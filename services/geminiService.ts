
import { GoogleGenAI, Type } from "@google/genai";
import { AISuggestion, Priority } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  // In a real app, you might want to handle this more gracefully,
  // but for this example, we'll throw an error if the key is missing.
  throw new Error("API_KEY environment variable not set.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const suggestionSchema = {
  type: Type.OBJECT,
  properties: {
    category: {
      type: Type.STRING,
      description: "Kategorikan masalah ini ke dalam salah satu dari: Koneksi Lambat, Tidak Ada Internet, Masalah Tagihan, Sinyal Lemah, atau Pertanyaan Umum.",
    },
    priority: {
      type: Type.STRING,
      description: "Tentukan prioritas tiket (Rendah, Sedang, Tinggi) berdasarkan urgensi masalah.",
      enum: [Priority.LOW, Priority.MEDIUM, Priority.HIGH]
    },
    troubleshootingSteps: {
      type: Type.ARRAY,
      description: "Berikan 3-4 langkah pemecahan masalah awal yang bisa disarankan kepada pelanggan.",
      items: {
        type: Type.STRING
      }
    }
  },
  required: ['category', 'priority', 'troubleshootingSteps']
};

export const getTicketSuggestions = async (description: string): Promise<AISuggestion> => {
  try {
    const result = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Analisa keluhan pelanggan berikut dan berikan saran dalam format JSON. Keluhan: "${description}"`,
      config: {
        responseMimeType: "application/json",
        responseSchema: suggestionSchema,
      }
    });

    const jsonText = result.text.trim();
    // In case the response is wrapped in markdown, remove it.
    const cleanJson = jsonText.replace(/^```json\n?/, '').replace(/```$/, '');
    
    const parsedJson = JSON.parse(cleanJson);

    // Validate the priority enum value to prevent invalid data
    const priorityValues = Object.values(Priority) as string[];
    if (!priorityValues.includes(parsedJson.priority)) {
        console.warn(`AI returned an invalid priority: ${parsedJson.priority}. Defaulting to Medium.`);
        parsedJson.priority = Priority.MEDIUM;
    }

    return parsedJson as AISuggestion;

  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw new Error("Failed to fetch suggestions from Gemini API.");
  }
};
