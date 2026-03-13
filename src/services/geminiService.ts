import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface PredictionResult {
  disease: string;
  probability: number;
  description: string;
  precautions: string[];
  urgency: "low" | "medium" | "high";
}

export interface HealthAnalysis {
  predictions: PredictionResult[];
  summary: string;
  disclaimer: string;
}

export async function analyzeSymptoms(symptoms: string[]): Promise<HealthAnalysis> {
  const model = "gemini-3.1-pro-preview";
  
  const prompt = `Analyze the following symptoms and provide a health prediction analysis:
  Symptoms: ${symptoms.join(", ")}
  
  Provide exactly 3 potential diseases with probability scores (0-1), precautions, and urgency levels.
  Also include a brief summary and a medical disclaimer.`;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          predictions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                disease: { type: Type.STRING },
                probability: { type: Type.NUMBER },
                description: { type: Type.STRING },
                precautions: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING }
                },
                urgency: { 
                  type: Type.STRING,
                  enum: ["low", "medium", "high"]
                }
              },
              required: ["disease", "probability", "description", "precautions", "urgency"]
            }
          },
          summary: { type: Type.STRING },
          disclaimer: { type: Type.STRING }
        },
        required: ["predictions", "summary", "disclaimer"]
      }
    }
  });

  return JSON.parse(response.text || "{}") as HealthAnalysis;
}
