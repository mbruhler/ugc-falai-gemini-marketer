import { NextRequest, NextResponse } from 'next/server';
import { createGoogleAIClient, generateText } from '@/lib/google-ai';

interface GenerateScriptRequest {
  userPrompt: string;
  brand: {
    name: string;
    products: string[];
    tone: string;
    targetAudience: string;
    values: string[];
    tagline: string;
  };
  googleApiKey: string;
}

export async function POST(request: NextRequest) {
  try {
    const body: GenerateScriptRequest = await request.json();

    if (!body.userPrompt) {
      return NextResponse.json(
        { error: 'User prompt is required' },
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

    const prompt = `You are a professional UGC (User Generated Content) script writer. Write a short, engaging video script for a talking head video.

REQUIREMENTS:
- Maximum 50 words (this is CRITICAL - the video is only 3-5 seconds)
- Write in first person, as if the person is speaking directly to camera
- Be natural, conversational, and authentic
- Include a hook at the beginning
- Focus on ONE key benefit or message
- End with a subtle call to action if space allows

BRAND CONTEXT:
- Brand name: ${body.brand.name}
- Products/Services: ${body.brand.products.join(', ')}
- Tone: ${body.brand.tone}
- Target audience: ${body.brand.targetAudience || 'general consumers'}
- Brand values: ${body.brand.values?.join(', ') || 'quality, trust'}
${body.brand.tagline ? `- Tagline: ${body.brand.tagline}` : ''}

USER REQUEST:
${body.userPrompt}

Write ONLY the script text, nothing else. No stage directions, no quotes, just the words the person will say.`;

    let script;
    try {
      script = await generateText(client, prompt, { maxTokens: 256 });
    } catch (error) {
      return NextResponse.json(
        {
          error: 'Script generation failed',
          details: error instanceof Error ? error.message : 'Unknown error'
        },
        { status: 500 }
      );
    }

    // Clean the script
    script = script.trim();
    // Remove quotes if present
    if ((script.startsWith('"') && script.endsWith('"')) ||
        (script.startsWith("'") && script.endsWith("'"))) {
      script = script.slice(1, -1);
    }

    // Count words
    const wordCount = script.split(/\s+/).filter(w => w.length > 0).length;

    return NextResponse.json({
      script,
      wordCount,
    });
  } catch (error) {
    console.error('Generate script error:', error);
    return NextResponse.json(
      {
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
