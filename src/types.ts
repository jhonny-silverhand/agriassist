export type Language = 'en' | 'mr';

export interface ProductDetails {
  id: string;
  timestamp: number;
  imageUrl?: string;
  name: string;
  wholesalePrice: string;
  retailMinPrice: string;
  retailMaxPrice: string;
  description: string;
  analysisText: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
}
