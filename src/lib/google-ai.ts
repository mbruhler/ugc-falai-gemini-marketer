import { GoogleGenAI, HarmCategory, HarmBlockThreshold } from '@google/genai';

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
  const { model = 'gemini-3-pro-preview', maxTokens } = options;

  try {
    const response = await client.models.generateContent({
      model,
      contents: [
        {
          role: 'user',
          parts: [{ text: prompt }]
        }
      ],
    });

    let text = response.text;
    
    // Fallback: try to get text directly from parts if helper fails (e.g. on MAX_TOKENS)
    if (!text && response.candidates && response.candidates.length > 0) {
        const parts = response.candidates[0].content?.parts;
        if (parts && parts.length > 0) {
            text = parts.map(p => p.text || '').join('');
        }
    }

    if (!text) {
      const candidate = response.candidates?.[0];
      const finishReason = candidate?.finishReason;
      const safetyRatings = candidate?.safetyRatings;
      console.error('Generation failed details:', {
        finishReason,
        safetyRatings,
        promptFeedback: response.promptFeedback
      });
      throw new Error(`No text generated. FinishReason: ${finishReason}`);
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

/**
 * Uploads a file to Google AI File API
 */
export async function uploadFile(
  client: GoogleGenAI,
  buffer: Buffer,
  mimeType: string
): Promise<any> {
  try {
    const uploadResult = await client.files.upload({
      file: new Blob([new Uint8Array(buffer)], { type: mimeType }),
      config: { mimeType }
    });
    
    return uploadResult;
  } catch (error) {
    console.error('File upload failed:', error);
    throw new Error('Failed to upload file to Google AI');
  }
}

/**
 * Helper to poll file state until ACTIVE
 */
async function waitForFileActive(client: GoogleGenAI, fileName: string): Promise<void> {
  const maxRetries = 30; // 30 seconds max wait
  const delayMs = 1000;

  for (let i = 0; i < maxRetries; i++) {
    const file = await client.files.get({ name: fileName });
    
    if (file.state === 'ACTIVE') {
      return;
    }
    
    if (file.state === 'FAILED') {
      throw new Error(`File processing failed: ${file.error?.message || 'Unknown error'}`);
    }

    // Wait before next check
    await new Promise(resolve => setTimeout(resolve, delayMs));
  }

  throw new Error('Timeout waiting for file to become active');
}

/**
 * Analyzes video content using Gemini
 */
export async function analyzeVideo(
  client: GoogleGenAI,
  fileUri: string,
  mimeType: string,
  fileName?: string // Optional fileName for status checking
): Promise<string> {
  const prompt = `Analyze this video clip for a marketing montage. 
  Describe the visual content, action, lighting, and mood. 
  Identify any specific products or key features shown. 
  Keep the description concise (under 50 words) but descriptive enough for an editor to know where to place it.
  Start with "Shot of..." or "Close up of...".`;

  try {
    // If fileName is provided, wait for it to be active
    // If not, we try to extract it from uri or skip waiting (risky)
    if (fileName) {
        await waitForFileActive(client, fileName);
    } else if (fileUri.includes('/files/')) {
        // Simple extraction heuristic: .../files/NAME
        // But better to require fileName explicitly
        const extractedName = 'files/' + fileUri.split('/files/')[1];
        if (extractedName) {
             await waitForFileActive(client, extractedName);
        }
    }

    const response = await client.models.generateContent({
      model: 'gemini-3-pro-preview', // Using 3 Pro for best video understanding
      contents: [
        {
          role: 'user',
          parts: [
            { fileData: { fileUri, mimeType } },
            { text: prompt }
          ]
        }
      ]
    });

    const text = response.text;
    if (!text) return 'Analysis failed: No description generated';
    return text.trim();
  } catch (error) {
    console.error('Video analysis failed:', error);
    if (error instanceof Error && error.message.includes('FAILED_PRECONDITION')) {
        return 'Analysis pending (File processing)...';
    }
    return 'Analysis failed';
  }
}
