import React, { useState, useEffect, useRef } from 'react';
import { db } from '../lib/firebase';
import { collection, updateDoc, doc, addDoc, getDocs, query, where } from 'firebase/firestore';
import { useAuth } from '../hooks/useAuth';
import { geminiService } from '../lib/gemini';
import { Bot, Send, X, Minimize2, Maximize2, Loader2, Sparkles, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { Type } from '@google/genai';

export default function OmniAssistant() {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{role: 'user' | 'model', content: string}[]>([
    { role: 'model', content: 'Omni-AI Executive Assistant initialized. I can modify business data, manage finances, or update your social presence. How can I assist your operations today?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const updateData = async (type: string, id: string, updates: any) => {
    try {
      const collectionMap: any = {
        'business': 'businesses',
        'transaction': 'transactions',
        'task': 'tasks',
        'post': 'posts'
      };
      await updateDoc(doc(db, collectionMap[type], id), {
        ...updates,
        updatedAt: new Date().toISOString()
      });
      return `Successfully updated ${type} ${id}.`;
    } catch (e: any) {
      return `Error updating ${type}: ${e.message}`;
    }
  };

  const toolDefinitions = [
    {
      name: "update_business",
      parameters: {
        type: Type.OBJECT,
        description: "Update a business profile's details",
        properties: {
          id: { type: Type.STRING, description: "The business ID" },
          name: { type: Type.STRING, description: "New name" },
          description: { type: Type.STRING, description: "New description" }
        },
        required: ["id"]
      }
    },
    {
      name: "update_transaction",
      parameters: {
        type: Type.OBJECT,
        description: "Update a financial transaction",
        properties: {
          id: { type: Type.STRING, description: "The transaction ID" },
          amount: { type: Type.NUMBER, description: "New amount (numeric)" },
          description: { type: Type.STRING, description: "New description" }
        },
        required: ["id"]
      }
    }
  ];

  const handleSend = async () => {
    if (!input.trim() || !user) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setLoading(true);

    try {
      // For simplicity in this demo, we'll use a text-based instruction to tell Gemini to "reply with a specific command" 
      // if it wants to update data, then we'll parse it. 
      // Functional tool calling requires a bit more boilerplate with history management.
      
      const prompt = `User Request: "${userMessage}"
      
      You are an AI Executive Taskmaster. You can modify data by including a command in your response like [UPDATE_BUSINESS id="x" name="y"]. 
      Available commands:
      [UPDATE_BUSINESS id="..." name="..." description="..."]
      [UPDATE_TRANSACTION id="..." amount="..." description="..."]
      [UPDATE_TASK id="..." status="..." title="..."]
      [UPDATE_POST id="..." content="..." status="..."]
      
      Respond to the user naturally, and include the command ONLY if they asked for a change.`;

      const responseText = await geminiService.strategicChat(
        "Executive Suite",
        "Master Control Hub for multiple entities. User is authorized for all changes.",
        prompt,
        messages.map(m => ({ role: m.role, parts: m.content }))
      );

      // Parse commands from response
      const commandRegex = /\[(\w+)\s+([^\]]+)\]/g;
      let match;
      const processedResponse = responseText;

      while ((match = commandRegex.exec(responseText)) !== null) {
        const cmd = match[1];
        const argsStr = match[2];
        const args: any = {};
        
        argsStr.split(/\s+/).forEach(arg => {
          const [key, val] = arg.split('=');
          if (key && val) args[key] = val.replace(/"/g, '');
        });

        if (cmd === 'UPDATE_BUSINESS' && args.id) {
          await updateData('business', args.id, { ...args });
        } else if (cmd === 'UPDATE_TRANSACTION' && args.id) {
          await updateData('transaction', args.id, { ...args, amount: Number(args.amount) || undefined });
        } else if (cmd === 'UPDATE_TASK' && args.id) {
          await updateData('task', args.id, { ...args });
        } else if (cmd === 'UPDATE_POST' && args.id) {
          await updateData('post', args.id, { ...args });
        }
      }

      setMessages(prev => [...prev, { role: 'model', content: processedResponse.replace(/\[[^\]]+\]/g, '(Modified data as requested)') }]);
    } catch (e) {
      console.error(e);
      setMessages(prev => [...prev, { role: 'model', content: "Operational error: Failed to process intelligence stream." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="fixed bottom-8 right-8 z-[100]">
        <button 
          onClick={() => setIsOpen(!isOpen)}
          className={cn(
            "w-16 h-16 rounded-3xl flex items-center justify-center transition-all shadow-2xl",
            isOpen ? "bg-slate-900 rotate-90 scale-90" : "bg-indigo-600 hover:scale-110 active:scale-95"
          )}
        >
          {isOpen ? <X className="w-8 h-8 text-white" /> : <Bot className="w-8 h-8 text-white" />}
          {!isOpen && (
            <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-600 rounded-full border-2 border-white animate-pulse" />
          )}
        </button>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed bottom-28 right-8 w-96 h-[500px] bg-slate-900 rounded-3xl shadow-2xl border border-slate-800 flex flex-col z-[100] overflow-hidden"
          >
            <div className="p-6 bg-slate-950 text-white flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white/10 rounded-xl">
                  <Sparkles className="w-5 h-5 text-indigo-400" />
                </div>
                <div>
                  <h3 className="font-bold text-sm tracking-tight leading-none mb-1">Omni Assistant</h3>
                  <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest">Active Intelligence</p>
                </div>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="p-1 hover:bg-white/10 rounded-lg transition-colors"
              >
                <Minimize2 className="w-4 h-4" />
              </button>
            </div>

            <div 
              ref={scrollRef}
              className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-950/50"
            >
              {messages.map((m, i) => (
                <div 
                  key={i}
                  className={cn(
                    "flex flex-col gap-1 max-w-[85%]",
                    m.role === 'user' ? "ml-auto items-end" : "mr-auto items-start"
                  )}
                >
                  <div className={cn(
                    "p-3 rounded-2xl text-[11px] font-medium leading-relaxed font-mono",
                    m.role === 'user' 
                      ? "bg-indigo-600 text-white rounded-tr-none shadow-lg shadow-indigo-600/20" 
                      : "bg-slate-800 text-slate-100 border border-slate-700 rounded-tl-none shadow-sm"
                  )}>
                    {m.content}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex items-center gap-2 text-slate-400">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span className="text-[10px] font-bold uppercase tracking-widest">Synthesizing...</span>
                </div>
              )}
            </div>

            <div className="p-4 bg-slate-900 border-t border-slate-800">
              <div className="relative">
                <input 
                  type="text"
                  placeholder="Request modification or intelligence..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  className="w-full bg-slate-800 border-none rounded-2xl pl-4 pr-12 py-3 text-xs font-bold text-slate-100 focus:ring-2 focus:ring-indigo-500/20 transition-all outline-none placeholder:text-slate-500"
                />
                <button 
                  onClick={handleSend}
                  disabled={loading || !input.trim()}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-all disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
              <div className="mt-3 flex items-center gap-2 justify-center">
                 <AlertCircle className="w-3 h-3 text-amber-500" />
                 <p className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">Authorized for direct database writes</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
