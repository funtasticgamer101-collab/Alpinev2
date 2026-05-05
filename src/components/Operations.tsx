import React, { useEffect, useState } from 'react';
import { collection, query, where, onSnapshot, addDoc, updateDoc, doc, deleteDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../hooks/useAuth';
import { Business, Task, TaskStatus, InventoryItem } from '../types';
import { CheckCircle2, Circle, Clock, Plus, Trash2, Package, Boxes, AlertCircle } from 'lucide-react';
import { cn, formatDate } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

export default function Operations({ selectedBizId: globalBizId }: { selectedBizId: string }) {
  const { user } = useAuth();
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [selectedBiz, setSelectedBiz] = useState<string>('all');

  useEffect(() => {
    setSelectedBiz(globalBizId);
  }, [globalBizId]);
  
  // New Task form
  const [taskTitle, setTaskTitle] = useState('');
  const [taskBiz, setTaskBiz] = useState('');

  useEffect(() => {
    if (!user) return;
    
    onSnapshot(collection(db, 'businesses'), (snap) => {
      const bizData = snap.docs.map(d => ({ id: d.id, ...d.data() } as Business));
      setBusinesses(bizData);
      if (bizData.length > 0 && !taskBiz) setTaskBiz(bizData[0].id);
    });

    const tasksQuery = query(collection(db, 'tasks'), where('authorId', '==', user.uid));
    onSnapshot(tasksQuery, (snap) => {
      setTasks(snap.docs.map(d => ({ id: d.id, ...d.data() } as Task)));
    });

    onSnapshot(collection(db, 'inventory'), (snap) => {
      setInventory(snap.docs.map(d => ({ id: d.id, ...d.data() } as InventoryItem)));
    });
  }, [user]);

  const addTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !taskTitle || !taskBiz) return;
    await addDoc(collection(db, 'tasks'), {
      businessId: taskBiz,
      title: taskTitle,
      status: TaskStatus.TODO,
      description: '',
      dueDate: new Date().toISOString(),
      authorId: user.uid
    });
    setTaskTitle('');
  };

  const toggleTask = async (task: Task) => {
    const nextStatus = task.status === TaskStatus.DONE ? TaskStatus.TODO : TaskStatus.DONE;
    await updateDoc(doc(db, 'tasks', task.id), { status: nextStatus });
  };

  const filteredTasks = selectedBiz === 'all' ? tasks : tasks.filter(t => t.businessId === selectedBiz);
  const filteredInventory = selectedBiz === 'all' ? inventory : inventory.filter(i => i.businessId === selectedBiz);

  return (
    <div className="space-y-10 pb-12">
      <div className="grid grid-cols-12 gap-6">
        {/* Task Manager */}
        <section className="col-span-12 lg:col-span-7 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              Strategic Tasks
            </h3>
          </div>

          <div className="bento-card !p-0 overflow-hidden border-slate-800 bg-slate-900/30">
            <form onSubmit={addTask} className="p-4 bg-slate-950/50 border-b border-slate-800 flex gap-3">
              <input 
                type="text"
                placeholder="Queue high-priority goal..."
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-4 py-2 text-[11px] font-black uppercase tracking-widest text-slate-300 outline-none focus:ring-2 focus:ring-indigo-500/20 placeholder:text-slate-700"
              />
              <button className="bg-indigo-500 text-white p-2 rounded-xl hover:bg-indigo-400 transition-all shadow-xl shadow-indigo-500/10">
                <Plus className="w-4 h-4" />
              </button>
            </form>

            <div className="divide-y divide-slate-800">
              <AnimatePresence initial={false}>
                {filteredTasks.length === 0 ? (
                  <div className="p-12 text-center text-slate-300 italic text-xs">Queue clear for current window.</div>
                ) : (
                  filteredTasks.sort((a,b) => (a.status === TaskStatus.DONE ? 1 : -1)).map(task => (
                    <motion.div 
                      key={task.id}
                      layout
                      className={cn("p-5 flex items-center gap-4 group transition-all", task.status === TaskStatus.DONE && "opacity-40")}
                    >
                      <button onClick={() => toggleTask(task)} className="text-indigo-600 hover:scale-110 transition-transform">
                        {task.status === TaskStatus.DONE ? <CheckCircle2 className="w-5 h-5" /> : <Circle className="w-5 h-5 text-slate-300" />}
                      </button>
                      <div className="flex-1">
                        <p className={cn("text-xs font-black text-white uppercase tracking-tight", task.status === TaskStatus.DONE && "line-through opacity-40 font-normal")}>
                          {task.title}
                        </p>
                        <p className="text-[9px] font-black uppercase text-slate-500 tracking-widest">
                          {businesses.find(b => b.id === task.businessId)?.name}
                        </p>
                      </div>
                      <button onClick={() => deleteDoc(doc(db, 'tasks', task.id))} className="opacity-0 group-hover:opacity-100 p-2 text-slate-300 hover:text-rose-500 transition-all">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </motion.div>
                  ))
                )}
              </AnimatePresence>
            </div>
          </div>
        </section>

        {/* Inventory Section */}
        <section className="col-span-12 lg:col-span-5 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <Boxes className="w-4 h-4" />
              Supply Analytics
            </h3>
          </div>

          <div className="bento-card !p-0 overflow-hidden border-slate-800 bg-slate-900/30">
             <div className="p-6 border-b border-slate-800 bg-amber-500/10">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-amber-500/20 rounded-xl flex items-center justify-center border border-amber-500/30">
                    <AlertCircle className="w-4 h-4 text-amber-500" />
                  </div>
                  <div>
                    <h4 className="text-[11px] font-black text-white uppercase tracking-tight">Active Depletion Alerts</h4>
                    <p className="text-[9px] text-amber-500/70 font-black uppercase tracking-tighter">Critical thresholds identified</p>
                  </div>
                </div>
             </div>

             <div className="divide-y divide-slate-800">
                {filteredInventory.length === 0 ? (
                  <div className="p-20 text-center text-slate-600 italic text-[10px] uppercase font-black tracking-widest">Standard asset levels maintained.</div>
                ) : (
                  filteredInventory.map(item => (
                    <div key={item.id} className="p-6 flex items-center justify-between group hover:bg-slate-900/50 transition-all">
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          "w-9 h-9 rounded-xl flex items-center justify-center border",
                          item.quantity < item.minThreshold ? "bg-rose-500/10 text-rose-500 border-rose-500/20" : "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
                        )}>
                          <Package className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-xs font-black text-white uppercase tracking-tight">{item.name}</p>
                          <p className="text-[9px] font-black uppercase text-slate-500 tracking-widest italic">Inventory Stock Level</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className={cn("text-lg font-black tracking-tighter uppercase", 
                          item.quantity < item.minThreshold ? "text-rose-500" : "text-white"
                        )}>
                          {item.quantity} 
                          <span className="text-[10px] ml-1 opacity-40 font-black uppercase tracking-widest">{item.unit}</span>
                        </p>
                      </div>
                    </div>
                  ))
                )}
             </div>
          </div>
        </section>
      </div>
    </div>
  );
}
