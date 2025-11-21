export interface GeneratedImage {
  id: string;
  url: string; // Base64 data URL
  angle: string;
  prompt: string;
  status: 'loading' | 'success' | 'error';
  timestamp: number;
}

export interface GenerationSettings {
  backgroundDescription: string;
  propsDescription: string;
  selectedAngles: string[];
}

export const AVAILABLE_ANGLES = [
  "Front View",
  "Side Profile (Left)",
  "Side Profile (Right)",
  "Back View",
  "Three-Quarter View",
  "Close-up Portrait",
  "Low Angle",
  "High Angle"
];