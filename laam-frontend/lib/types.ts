export interface ApiEnvelope<T> {
  success: boolean;
  data?: T;
  error?: { code: string; message: string };
  timestamp: string;
}

export interface Variant {
  size: string;
  stock: number;
}

export interface DeliveryOption {
  days: number;
  price: number;
}

export interface Delivery {
  standard: DeliveryOption;
  express: DeliveryOption;
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: string;
  description: string;
  basePrice: number;
  images: string[];
  variants: Variant[];
  delivery: Delivery;
}

export interface ScoreSignal {
  name: string;
  points: number;
  maxPoints: number;
  reason: string;
}

export interface SuitabilityResult {
  productId: string;
  size: string;
  available: boolean;
  score: number;
  maxScore: number;
  breakdown: { signals: ScoreSignal[] };
}

export interface AlternativeResult {
  productId: string;
  name: string;
  brand: string;
  basePrice: number;
  image: string;
  score: number;
  maxScore: number;
}
