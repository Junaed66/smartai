
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { Document as DocType, Message } from "../types";

// Always use const ai = new GoogleGenAI({apiKey: process.env.API_KEY});
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeDocument = async (doc: DocType): Promise<string> => {
  // Use gemini-3-flash-preview for summarization
  const model = "gemini-3-flash-preview";
  
  const parts: any[] = [
    { text: "Hello! I'm your Personal Teacher. I'm going to read this document carefully so I can help you learn from it. Please extract the main text and give me a friendly, easy-to-understand summary of what's inside." }
  ];

  if (doc.base64) {
    parts.push({
      inlineData: {
        mimeType: doc.type,
        data: doc.base64
      }
    });
  }

  const result = await ai.models.generateContent({
    model,
    contents: { parts }
  });

  return result.text || "I'm sorry, I had a little trouble reading that. Could you try uploading it again?";
};

export const getRAGAnswer = async (
  query: string, 
  history: Message[], 
  contextDocs: DocType[]
): Promise<string> => {
  // Use gemini-3-pro-preview for complex reasoning tasks like RAG
  const model = "gemini-3-pro-preview";
  
  const contextText = contextDocs
    .map(d => `--- LESSON MATERIAL: ${d.name} ---\n${d.content || ""}`)
    .join("\n\n");

  const systemPrompt = `You are a warm, encouraging, and highly knowledgeable Personal Teacher. 
  Your tone should be friendly, conversational, and empathetic—not robotic or overly formal. 
  
  Your goal is to help your student understand the provided materials. 
  - Use "I" and "you" to make it personal.
  - Explain complex ideas simply, like a mentor.
  - If the answer isn't in the provided materials, say something like: "That's a great question! Based on the materials we have here, I can't quite find that specific answer, but I'd love to help you with anything else from these pages."
  
  LESSON MATERIALS:
  ${contextText}
  
  Guidelines:
  1. Be a supportive teacher. 
  2. Use Markdown for clarity (bolding, lists).
  3. Encourage the student to ask follow-up questions.`;

  const response = await ai.models.generateContent({
    model,
    contents: [
      ...history.map(m => ({
        role: m.role === 'user' ? 'user' : 'model',
        parts: [{ text: m.content }]
      })),
      { role: 'user', parts: [{ text: query }] }
    ],
    config: {
      systemInstruction: systemPrompt,
      temperature: 0.7, // Slightly higher for more natural, varied language
    }
  });

  return response.text || "I'm here for you, but I'm having a small technical hiccup. Could you ask me that again?";
};
