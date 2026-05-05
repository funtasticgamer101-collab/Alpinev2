import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ 
  apiKey: process.env.GEMINI_API_KEY 
});

export const geminiService = {
  async generateSocialContent(businessName: string, businessDescription: string, topic: string) {
    const prompt = `You are an expert social media manager for "${businessName}". 
    Business Context: ${businessDescription}
    Topic/Event: ${topic}
    
    Generate 3 distinct social media post drafts. 
    Format each as a JSON object within an array. Each object should have:
    - content: The actual post text (including relevant hashtags).
    - platform: Best suited platform (Instagram, Facebook, LinkedIn, etc.).
    - tone: Described tone (Professional, Playful, Artistic, etc.).
    - imageSuggestion: A brief prompt for an image generation tool.`;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    try {
      return JSON.parse(response.text || "[]");
    } catch (e) {
      console.error("Failed to parse Gemini response", e);
      return [];
    }
  },

  async generateBusinessAdvice(businessName: string, query: string) {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Business: ${businessName}. Advice needed for: ${query}. Provide a concise, actionable 3-point plan.`,
    });
    return response.text;
  },

  async generateMarketResearch(businessName: string, businessDescription: string) {
    const prompt = `You are a strategic market analyst. Perform deep market research for "${businessName}". 
    Business Context: ${businessDescription}
    
    Provide a comprehensive report in JSON format with the following structure:
    {
      "trends": ["trend 1", "trend 2", "trend 3"],
      "competitors": [
        {"name": "Competitor A", "strategy": "Brief description of their strategy"},
        {"name": "Competitor B", "strategy": "Brief description of their strategy"}
      ],
      "sentiment": "Summary of current customer sentiment and market perception",
      "actionableInsights": ["insight 1", "insight 2", "insight 3"]
    }
    
    Ensure the insights are specific to the business niche.`;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    try {
      return JSON.parse(response.text || "{}");
    } catch (e) {
      console.error("Failed to parse Gemini research response", e);
      return null;
    }
  },

  async generateFinancialForecast(businessName: string, transactions: any[]) {
    const prompt = `You are a financial strategic analyst for ${businessName}. 
    Based on the following recent transactions:
    ${JSON.stringify(transactions.slice(0, 20))}
    
    Provide a financial forecast for the next quarter in JSON format:
    {
      "projectedRevenue": number,
      "projectedGrowth": string (percentage),
      "riskAssessment": "Low/Medium/High",
      "summary": "Short paragraph explaining the outlook",
      "recommendations": ["rec 1", "rec 2"]
    }`;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    try {
      return JSON.parse(response.text || "{}");
    } catch (e) {
      console.error("Failed to parse Gemini forecast response", e);
      return null;
    }
  },

  async generateCampaignIdeas(businessName: string, businessDescription: string, trends: string[]) {
    const prompt = `You are a creative marketing director for "${businessName}".
    Business Context: ${businessDescription}
    Recent Market Trends: ${trends.join(', ')}
    
    Generate 2 unique marketing campaign concepts based on this context and these trends.
    Format as JSON:
    [
      {
        "title": "Campaign Name",
        "theme": "Core creative theme",
        "audience": "Primary target audience",
        "hooks": ["Hook 1", "Hook 2"],
        "strategy": "One sentence implementation plan"
      }
    ]`;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    try {
      return JSON.parse(response.text || "[]");
    } catch (e) {
      console.error("Failed to parse Gemini campaign response", e);
      return [];
    }
  },

  async strategicChat(businessName: string, businessDescription: string, message: string, history: { role: 'user' | 'model', parts: string }[]) {
    const chat = ai.chats.create({
      model: "gemini-3-flash-preview",
      history: [
        {
          role: "user",
          parts: [{ text: `You are the Alpine AI Strategic Advisor for "${businessName}". Context: ${businessDescription}. Your goal is to provide high-level, actionable business management advice. Be professional yet encouraging, like an elite executive consultant.` }]
        },
        ...history.map(h => ({ role: h.role, parts: [{ text: h.parts }] }))
      ]
    });

    const result = await chat.sendMessage({ message });
    return result.text;
  }
};
