import { GoogleGenAI, Type } from '@google/genai';
import { ProductDetails } from '../types';

const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
if (!apiKey) {
  throw new Error('Missing VITE_GEMINI_API_KEY. Add it to .env before building.');
}

// Initialize Gemini client from Vite environment at build time.
const ai = new GoogleGenAI({ apiKey });

export async function analyzeProductImage(
  base64Image: string,
  mimeType: string,
  language: 'en' | 'mr',
  isBarcode: boolean = false
): Promise<Omit<ProductDetails, 'id' | 'timestamp' | 'imageUrl'>> {
  const langInstruction = language === 'mr' ? 'Respond entirely in Marathi.' : 'Respond entirely in English.';
  const prompt = isBarcode
    ? `Analyze this barcode/QR code. Identify the gardening product it represents. Provide the product name, estimated wholesale price, minimum retail selling price, maximum retail selling price, and a brief description. ${langInstruction}`
    : `Analyze this photo of a gardening product. Identify it and provide the product name, estimated wholesale price, minimum retail selling price, maximum retail selling price, and a brief description. ${langInstruction}`;

  const response = await ai.models.generateContent({
    model: 'gemini-3.1-pro-preview',
    contents: {
      parts: [
        {
          inlineData: {
            data: base64Image,
            mimeType: mimeType,
          },
        },
        { text: prompt },
      ],
    },
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING, description: 'Product name' },
          wholesalePrice: { type: Type.STRING, description: 'Estimated wholesale price with currency' },
          retailMinPrice: { type: Type.STRING, description: 'Minimum recommended retail selling price with currency' },
          retailMaxPrice: { type: Type.STRING, description: 'Maximum recommended retail selling price with currency' },
          description: { type: Type.STRING, description: 'Brief description of the product and its uses' },
          analysisText: { type: Type.STRING, description: 'A conversational summary of the analysis to be read aloud' },
        },
        required: ['name', 'wholesalePrice', 'retailMinPrice', 'retailMaxPrice', 'description', 'analysisText'],
      },
    },
  });

  if (!response.text) {
    throw new Error('No response from Gemini');
  }

  return JSON.parse(response.text);
}

export async function chatWithAssistant(
  message: string,
  history: { role: 'user' | 'model'; parts: { text: string }[] }[],
  language: 'en' | 'mr',
  contextProduct?: ProductDetails
) {
  const langInstruction = language === 'mr' ? 'Respond entirely in Marathi.' : 'Respond entirely in English.';
  const systemInstruction = `You are a helpful gardening assistant. You help retail sellers understand product pricing, uses, and general gardening advice. ${langInstruction} ${
    contextProduct
      ? `The user is currently looking at a product named "${contextProduct.name}". Wholesale: ${contextProduct.wholesalePrice}, Retail Min: ${contextProduct.retailMinPrice}, Retail Max: ${contextProduct.retailMaxPrice}. Description: ${contextProduct.description}. Use this context if relevant.`
      : ''
  }`;

  const chat = ai.chats.create({
    model: 'gemini-3.1-pro-preview',
    config: {
      systemInstruction: systemInstruction,
    },
  });

  const formattedHistory = history.map(h => `${h.role === 'user' ? 'User' : 'Assistant'}: ${h.parts[0].text}`).join('\n');
  const fullMessage = formattedHistory ? `Previous conversation:\n${formattedHistory}\n\nUser: ${message}` : message;

  const response = await chat.sendMessage({ message: fullMessage });
  return response.text;
}
