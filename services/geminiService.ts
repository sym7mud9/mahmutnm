
import { GoogleGenAI, Modality, GenerateContentResponse } from "@google/genai";
import { ImageFile } from '../types';

const MODEL_NAME = 'gemini-2.5-flash-image-preview';

export const editImage = async (
  sourceImage: ImageFile,
  destinationImage: ImageFile,
  prompt: string
): Promise<string | null> => {
  // Ensure the API key is available
  if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set.");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const parts = [
    {
      inlineData: {
        data: sourceImage.base64,
        mimeType: sourceImage.mimeType,
      },
    },
    {
      inlineData: {
        data: destinationImage.base64,
        mimeType: destinationImage.mimeType,
      },
    },
    {
      text: prompt,
    },
  ];

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: { parts },
      config: {
        responseModalities: [Modality.IMAGE, Modality.TEXT],
      },
    });

    // The API might return multiple parts (text, image). We need to find the image part.
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData && part.inlineData.data) {
        return part.inlineData.data; // This is the base64 string of the generated image
      }
    }
    
    // If no image part is found
    console.warn("API response did not contain an image part:", response);
    return null;
    
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw new Error("Failed to generate image from API.");
  }
};
