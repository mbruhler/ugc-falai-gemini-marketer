import { GoogleGenAI } from '@google/genai';

export function createGoogleAIClient(apiKey: string): GoogleGenAI {
  return new GoogleGenAI({ apiKey });
}

export interface TextGenerationOptions {
  model?: string;
  maxTokens?: number;
}

export async function generateText(
  client: GoogleGenAI,
  prompt: string,
  options: TextGenerationOptions = {}
): Promise<string> {
  const { model = 'gemini-3-flash-preview', maxTokens = 1024 } = options;

  try {
    const response = await client.models.generateContent({
      model,
      contents: prompt,
      config: {
        maxOutputTokens: maxTokens,
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error('No text generated');
    }
    return text;
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Text generation failed: ${error.message}`);
    }
    throw new Error('Text generation failed: Unknown error');
  }
}

export interface ImageGenerationOptions {
  model?: string;
  aspectRatio?: '1:1' | '9:16' | '16:9' | '3:4' | '4:3';
  numberOfImages?: number;
}

export async function generateImage(
  client: GoogleGenAI,
  prompt: string,
  options: ImageGenerationOptions = {}
): Promise<{ base64: string; mimeType: string }> {
  const {
    model = 'imagen-4.0-generate-001',
    aspectRatio = '9:16',
    numberOfImages = 1,
  } = options;

  try {
    const response = await client.models.generateImages({
      model,
      prompt,
      config: {
        numberOfImages,
        aspectRatio,
      },
    });

    const images = response.generatedImages;
    if (!images || images.length === 0) {
      throw new Error('No images generated');
    }

    const image = images[0];
    if (!image.image?.imageBytes) {
      throw new Error('No image data in response');
    }

    return {
      base64: image.image.imageBytes,
      mimeType: image.image.mimeType || 'image/png',
    };
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Image generation failed: ${error.message}`);
    }
    throw new Error('Image generation failed: Unknown error');
  }
}
