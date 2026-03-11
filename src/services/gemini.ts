import { GoogleGenAI, Type, Modality } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface ProductAnalysis {
  name: string;
  summary: string;
  pros: string[];
  cons: string[];
  trustScore: number; // 0-100
  trustReasoning: string;
}

export interface AnalysisResult {
  products: ProductAnalysis[];
  comparison?: string;
  recommendation?: string;
}

export async function analyzeProducts(
  urls: string[],
  imageBase64?: string,
  preferences?: string
): Promise<AnalysisResult> {
  const parts: any[] = [];
  
  let prompt = `Analyze the following products based on their reviews and details. `;
  if (urls.length > 0) {
    prompt += `Product URLs: ${urls.join(', ')}. `;
  }
  if (preferences) {
    prompt += `User preferences: ${preferences}. `;
  }
  prompt += `Extract common pros and cons, calculate a trust score (0-100) based on review quality/suspicious patterns, and provide a summary. `;
  if (urls.length > 1 || (urls.length === 1 && imageBase64)) {
    prompt += `Also provide a comparison and a personalized recommendation.`;
  } else {
    prompt += `Also provide a personalized recommendation based on the user preferences.`;
  }

  parts.push({ text: prompt });

  if (imageBase64) {
    parts.push({
      inlineData: {
        data: imageBase64.split(',')[1],
        mimeType: imageBase64.split(';')[0].split(':')[1],
      },
    });
  }

  const response = await ai.models.generateContent({
    model: 'gemini-3.1-pro-preview',
    contents: { parts },
    config: {
      tools: [{ googleSearch: {} }],
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          products: {
            type: Type.ARRAY,
            description: 'List of analyzed products',
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING, description: 'Product name' },
                summary: { type: Type.STRING, description: 'Summary of reviews' },
                pros: { type: Type.ARRAY, items: { type: Type.STRING }, description: 'List of pros' },
                cons: { type: Type.ARRAY, items: { type: Type.STRING }, description: 'List of cons' },
                trustScore: { type: Type.NUMBER, description: 'Trust score from 0 to 100 indicating review authenticity' },
                trustReasoning: { type: Type.STRING, description: 'Reasoning behind the trust score' },
              },
              required: ['name', 'summary', 'pros', 'cons', 'trustScore', 'trustReasoning'],
            },
          },
          comparison: { type: Type.STRING, description: 'Comparison of the products, if multiple' },
          recommendation: { type: Type.STRING, description: 'Personalized recommendation based on preferences' },
        },
        required: ['products'],
      },
    },
  });

  const text = response.text;
  if (!text) throw new Error('Failed to generate analysis');
  
  return JSON.parse(text) as AnalysisResult;
}

export async function generateSpeech(text: string): Promise<string> {
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-preview-tts',
    contents: [{ parts: [{ text }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: 'Kore' },
        },
      },
    },
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (!base64Audio) throw new Error('Failed to generate speech');
  
  return `data:audio/mp3;base64,${base64Audio}`;
}

export function createChatSession() {
  return ai.chats.create({
    model: 'gemini-3.1-pro-preview',
    config: {
      systemInstruction: 'You are a helpful AI shopping assistant. Answer questions about products, reviews, and comparisons based on the context provided by the user.',
    },
  });
}

export function getLiveAiInstance() {
  return ai;
}
