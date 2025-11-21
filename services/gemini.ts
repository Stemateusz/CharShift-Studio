import { GoogleGenAI } from "@google/genai";

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key is missing. Please check your environment configuration.");
  }
  return new GoogleGenAI({ apiKey });
};

/**
 * Clean a base64 string to ensure it doesn't have the data prefix for the API call
 * The API expects raw base64 data in the `data` field.
 */
const cleanBase64 = (base64: string): string => {
  return base64.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, '');
};

const getMimeType = (base64: string): string => {
  const match = base64.match(/^data:image\/(png|jpeg|jpg|webp);base64,/);
  return match ? `image/${match[1]}` : 'image/jpeg';
};

export const generateCharacterVariation = async (
  referenceImageBase64: string,
  angle: string,
  background: string,
  props: string
): Promise<string> => {
  const ai = getClient();
  const mimeType = getMimeType(referenceImageBase64);
  const rawBase64 = cleanBase64(referenceImageBase64);

  // Construct a prompt that enforces consistency while applying new attributes
  const prompt = `
    Generate a high-quality image of the character provided in the reference image.
    
    VIEWPOINT/ANGLE: ${angle}
    
    INSTRUCTIONS:
    1. CHARACTER CONSISTENCY: You MUST preserve the character's key facial features, hair color, hair style, and outfit style from the reference image. This is the same person.
    2. SETTING: ${background ? `Place the character in the following background: ${background}.` : 'Keep the background simple and neutral.'}
    3. PROPS/ACTION: ${props ? `The character is interacting with or holding: ${props}.` : ''}
    
    Style: Detailed, photorealistic or consistent with the reference art style.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            text: prompt,
          },
          {
            inlineData: {
              mimeType: mimeType,
              data: rawBase64,
            },
          },
        ],
      },
      config: {
        // Nano Banana does not support responseMimeType or responseSchema
        // We rely on extracting the image part from the response
      }
    });

    // Extract image from response
    if (response.candidates && response.candidates[0].content.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData && part.inlineData.data) {
          // Return valid data URI
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
    }

    throw new Error("No image data found in the response.");
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};