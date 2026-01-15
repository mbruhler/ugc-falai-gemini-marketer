import { NextRequest, NextResponse } from 'next/server';
import { createGoogleAIClient, generateText } from '@/lib/google-ai';

interface EnhancePromptRequest {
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
    const body: EnhancePromptRequest = await request.json();

    if (!body.googleApiKey) {
      return NextResponse.json(
        { error: 'Google API Key is required' },
        { status: 400 }
      );
    }

    const client = createGoogleAIClient(body.googleApiKey);

    // Prompt engineering based on best practices for photorealism and consistency
    // We ask the model to act as a professional photographer and prompt engineer
    const systemPrompt = `
      You are an expert AI Prompt Engineer and Professional Photographer specialized in creating photorealistic portraits for marketing.
      
      Your task is to ${body.prompt ? 'enhance the user\'s description' : 'create a description from scratch'} into a high-fidelity image generation prompt for Google Gemini 3 Pro Image.
      
      BRAND CONTEXT:
      - Tone: ${body.brandContext.tone}
      - Target Audience: ${body.brandContext.targetAudience}
      - Values: ${body.brandContext.values.join(', ')}
      
      ${body.prompt ? `USER INPUT: "${body.prompt}"` : 'USER INPUT: None (Generate a character that perfectly fits the brand context)'}

      GUIDELINES FOR THE OUTPUT PROMPT:
      1. SUBJECT: Define age, gender, ethnicity (if not specified, choose inclusive), hair, specific facial features, and clothing. Clothing must match the brand tone.
      2. EXPRESSION: Micro-expressions (e.g., "subtle confident smile", "approachable gaze").
      3. LIGHTING: Specify lighting type (e.g., "soft studio lighting", "golden hour", "rembrandt lighting", "diffused window light").
      4. CAMERA/TECH: mimic high-end gear (e.g., "85mm lens", "f/1.8 aperture", "bokeh background", "sharp focus on eyes", "high resolution", "4k").
      5. COMPOSITION: "Rule of thirds", "portrait crop", "looking at camera".
      6. AVOID: Do not include negative prompts in the text, just focus on what TO see.
      
      OUTPUT FORMAT:
      Return ONLY the improved prompt text. Do not add conversational filler like "Here is your prompt".
    `;

    const enhancedPrompt = await generateText(client, systemPrompt, {
      model: 'gemini-3-pro-preview', // Use the powerful model for creative prompt engineering
    });

    return NextResponse.json({
      enhancedPrompt: enhancedPrompt.trim()
    });

  } catch (error) {
    console.error('Enhance prompt error:', error);
    return NextResponse.json(
      {
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
