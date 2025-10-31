// FIX: Conform to @google/genai guidelines.
// 1. Initialize GoogleGenAI client directly with process.env.API_KEY, assuming it is always available.
// 2. Utilize systemInstruction for persona and output format guidance, separating it from the main prompt for better clarity and performance.
import { GoogleGenAI, Type } from "@google/genai";
import type { GeminiResponse } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const geminiSchema = {
  type: Type.OBJECT,
  properties: {
    person_detected: {
      type: Type.BOOLEAN,
      description: "Is there a person visible in the image?"
    },
    detections: {
      type: Type.ARRAY,
      description: "A list of all detected objects, including the person and any equipment.",
      items: {
        type: Type.OBJECT,
        properties: {
          label: {
            type: Type.STRING,
            description: "The name of the detected object (e.g., 'Person', 'Hard Hat', 'Safety Vest').",
          },
          box: {
            type: Type.OBJECT,
            description: "Bounding box coordinates for the object, normalized from 0.0 to 1.0.",
            properties: {
              x_min: { type: Type.NUMBER, description: "Normalized top-left x-coordinate." },
              y_min: { type: Type.NUMBER, description: "Normalized top-left y-coordinate." },
              x_max: { type: Type.NUMBER, description: "Normalized bottom-right x-coordinate." },
              y_max: { type: Type.NUMBER, description: "Normalized bottom-right y-coordinate." },
            },
            required: ["x_min", "y_min", "x_max", "y_max"],
          },
        },
        required: ["label", "box"],
      },
    },
  },
  required: ["person_detected", "detections"],
};

export async function analyzeImageForEquipment(base64ImageData: string): Promise<GeminiResponse> {
  const systemInstruction = `You are a computer vision system specializing in Personal Protective Equipment (PPE) detection. 
Return your findings as a JSON object that strictly adheres to the provided schema.
Ensure bounding boxes are accurate and normalized.`;

  const prompt = `Analyze this image to detect a person and all pieces of visible safety equipment.
Identify items like 'Hard Hat', 'Safety Vest', 'Safety Goggles', and 'Gloves'.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [
          { inlineData: { mimeType: "image/jpeg", data: base64ImageData } },
          { text: prompt }
        ],
      },
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: geminiSchema,
      },
    });

    const jsonText = response.text.trim();
    const parsedData: GeminiResponse = JSON.parse(jsonText);
    return parsedData;

  } catch (error) {
    console.error("Error calling Gemini API:", error);
    if (error instanceof Error && error.message.includes('JSON')) {
        throw new Error("The AI model returned an invalid format. Please try again.");
    }
    throw new Error("Failed to analyze image with Gemini API.");
  }
}
