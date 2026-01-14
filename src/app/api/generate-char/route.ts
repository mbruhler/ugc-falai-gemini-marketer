import { NextRequest, NextResponse } from 'next/server';
import { createGoogleAIClient, generateImage } from '@/lib/google-ai';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { v4 as uuidv4 } from 'uuid';

interface GenerateCharRequest {
  prompt: string;
  brandContext: {
    tone: string;
    targetAudience: string;
    values: string[];
  };
  googleApiKey: string;
}

export async function POST(request: NextRequest) {
  try {
    const body: GenerateCharRequest = await request.json();

    if (!body.prompt) {
      return NextResponse.json(
        { error: 'Prompt is required' },
        { status: 400 }
      );
    }

    if (!body.googleApiKey) {
      return NextResponse.json(
        { error: 'Google API Key is required' },
        { status: 400 }
      );
    }

    const client = createGoogleAIClient(body.googleApiKey);

    // Build enhanced prompt with brand context
    let enhancedPrompt = `Generate a professional portrait photo of a person for UGC marketing content.
The person should look friendly and approachable, suitable for video content.
Portrait should be vertical (9:16 aspect ratio), showing the person from chest up.
Background should be simple and clean.
The person should appear ${body.brandContext?.tone || 'professional'}.`;

    if (body.brandContext?.targetAudience) {
      enhancedPrompt += `\nThe person should appeal to: ${body.brandContext.targetAudience}`;
    }

    if (body.brandContext?.values?.length > 0) {
      enhancedPrompt += `\nBrand values to reflect: ${body.brandContext.values.join(', ')}`;
    }

    enhancedPrompt += `\n\nUser description: ${body.prompt}`;

    // Generate image
    let imageResult;
    try {
      imageResult = await generateImage(client, enhancedPrompt, {
        aspectRatio: '9:16',
        numberOfImages: 1,
      });
    } catch (error) {
      return NextResponse.json(
        {
          error: 'Generation failed',
          details: error instanceof Error ? error.message : 'Unknown error'
        },
        { status: 500 }
      );
    }

    // Save image to outputs folder
    const characterId = uuidv4();
    const outputDir = join(process.cwd(), 'outputs', 'characters');
    const imagePath = `outputs/characters/${characterId}.png`;
    const fullPath = join(process.cwd(), imagePath);

    try {
      // Ensure directory exists
      await mkdir(outputDir, { recursive: true });

      // Decode base64 and save
      const imageBuffer = Buffer.from(imageResult.base64, 'base64');
      await writeFile(fullPath, imageBuffer);
    } catch (error) {
      console.error('Failed to save image:', error);
      // Continue even if file save fails - client can still use base64
    }

    return NextResponse.json({
      characterId,
      imagePath,
      imageBase64: imageResult.base64,
    });
  } catch (error) {
    console.error('Generate character error:', error);
    return NextResponse.json(
      {
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
