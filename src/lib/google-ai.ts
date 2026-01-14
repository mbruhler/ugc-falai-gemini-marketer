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
  aspectRatio?: '1:1' | '9:16' | '16:9' | '3:4' | '4:3' | '5:4';
  numberOfImages?: number;
}

export async function generateImage(
  client: GoogleGenAI,
  prompt: string,
  options: ImageGenerationOptions = {}
): Promise<{ base64: string; mimeType: string }> {
  const {
    model = 'gemini-3-pro-image-preview',
    aspectRatio = '9:16',
    numberOfImages = 1,
  } = options;

  try {
    // Handle Gemini models (which use generateContent) vs Imagen models (which use generateImages)
    if (model.toLowerCase().startsWith('gemini')) {
      const response = await client.models.generateContent({
        model,
        contents: [
          {
            role: 'user',
            parts: [{ text: prompt }]
          }
        ],
        config: {
          responseModalities: ['IMAGE'],
          imageConfig: {
            aspectRatio: aspectRatio,
            // imageSize: '2K' // Can be added if needed, defaulted to model preference
          },
        },
      });

      const candidates = response.candidates;
      if (!candidates || candidates.length === 0) {
        throw new Error('No candidates generated');
      }

      const parts = candidates[0].content?.parts;
      if (!parts || parts.length === 0) {
        throw new Error('No content parts generated');
      }

      // Find the first image part
      const imagePart = parts.find(p => p.inlineData && p.inlineData.mimeType?.startsWith('image/'));

      if (!imagePart || !imagePart.inlineData?.data) {
        throw new Error('No image data found in response. The model may have refused to generate an image.');
      }

      return {
        base64: imagePart.inlineData.data,
        mimeType: imagePart.inlineData.mimeType || 'image/png',
      };
    } else {
      // Use standard Imagen API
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
    }
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Image generation failed: ${error.message}`);
    }
    throw new Error('Image generation failed: Unknown error');
  }
}
