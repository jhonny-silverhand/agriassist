import { GoogleGenAI, Type } from '@google/genai';
import { ProductDetails } from '../types';

const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
if (!apiKey) {
  throw new Error('Missing VITE_GEMINI_API_KEY. Add it to .env before building.');
}

const primaryModel = import.meta.env.VITE_GEMINI_MODEL?.trim() || 'gemini-2.5-flash';
const fallbackModels = (import.meta.env.VITE_GEMINI_FALLBACK_MODELS || 'gemini-2.0-flash,gemini-1.5-flash')
  .split(',')
  .map(model => model.trim())
  .filter(Boolean);
const modelCandidates = Array.from(new Set([primaryModel, ...fallbackModels]));

// Initialize Gemini client from Vite environment at build time.
const ai = new GoogleGenAI({ apiKey });

function isQuotaError(error: unknown): boolean {
  const normalized = error as { code?: number; status?: string; message?: string };
  if (normalized.code === 429) return true;
  if (normalized.status === 'RESOURCE_EXHAUSTED') return true;

  const message = normalized.message || '';
  return (
    message.includes('"code":429') ||
    /resource_exhausted/i.test(message) ||
    /quota exceeded/i.test(message) ||
    /too many requests/i.test(message)
  );
}

async function withModelFallback<T>(action: string, runner: (model: string) => Promise<T>): Promise<T> {
  let lastError: unknown;

  for (let i = 0; i < modelCandidates.length; i += 1) {
    const model = modelCandidates[i];
    try {
      return await runner(model);
    } catch (error) {
      lastError = error;
      const shouldRetry = isQuotaError(error) && i < modelCandidates.length - 1;
      if (!shouldRetry) {
        throw error;
      }
      console.warn(`[Gemini] ${action} failed on model "${model}" due to quota limits. Trying next fallback model.`);
    }
  }

  throw lastError instanceof Error ? lastError : new Error('Gemini request failed on all configured models.');
}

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

  const response = await withModelFallback('Image analysis', model =>
    ai.models.generateContent({
      model,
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
    })
  );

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

  const formattedHistory = history.map(h => `${h.role === 'user' ? 'User' : 'Assistant'}: ${h.parts[0].text}`).join('\n');
  const fullMessage = formattedHistory ? `Previous conversation:\n${formattedHistory}\n\nUser: ${message}` : message;

  const response = await withModelFallback('Chat request', async model => {
    const chat = ai.chats.create({
      model,
      config: {
        systemInstruction: systemInstruction,
      },
    });
    return chat.sendMessage({ message: fullMessage });
  });

  if (!response.text) {
    throw new Error('No response from Gemini');
  }

  return response.text;
}
