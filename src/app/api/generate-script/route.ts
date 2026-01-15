import { NextRequest, NextResponse } from 'next/server';
import { createGoogleAIClient, generateText } from '@/lib/google-ai';
import { MediaAsset } from '@/types';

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
  mediaAssets?: MediaAsset[];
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

    // Prepare media descriptions if available
    let mediaContext = '';
    if (body.mediaAssets && body.mediaAssets.length > 0) {
      mediaContext = `
AVAILABLE VISUAL FOOTAGE (B-ROLL) - ANALYSIS:
The user has uploaded the following video clips. You are reacting to and describing THESE SPECIFIC CLIPS.
${body.mediaAssets.map((asset, i) => `CLIP ${i + 1} [${asset.filename}]:
${asset.description || 'Product footage'}
`).join('\n')}

INSTRUCTION: 
1. **Reactionary Commentary Style**: The script MUST sound like a creator describing what is happening on screen RIGHT NOW. Use phrases like "Look at this...", "Check this out...", "I love how...", "See that?".
2. **Deep Visual Integration**: Do not just tell a generic story. Point out specific details visible in the B-roll analysis. If the analysis mentions "error handling feature", the script should say "They even added error handling!".
3. **Storytelling over B-roll**: Treat the provided clips as the primary content. The spoken words are the commentary track for these specific visuals.
4. Explicitly mark which clip is being commented on using [Visual: Clip X].
`;
    }

    const prompt = `You are an energetic UGC Creator making a "Show and Tell" or "Reaction" style video.
    
GOAL: Create a script that feels like you are showing the viewer the specific footage/product features provided in the B-roll context. You are storytelling OVER the footage.

REQUIREMENTS:
- Format: First-person commentary. High energy, authentic, specific.
- Style: "Look at this" / "Watch what happens when..." / "This detail is crazy...".
- Structure: Start immediately with a hook based on the visuals. Then guide the viewer through the specific features shown in the clips. End with a strong recommendation/CTA.
- Tone: Natural, conversational, enthusiastic, matching the brand tone.
- Detail: The script should be detailed and include clear instructions on how to combine visuals with the spoken words. Focus on quality and flow.

BRAND CONTEXT:
- Brand name: ${body.brand.name}
- Products/Services: ${body.brand.products.join(', ')}
- Tone: ${body.brand.tone}
- Target audience: ${body.brand.targetAudience || 'general consumers'}
- Brand values: ${body.brand.values?.join(', ') || 'quality, trust'}
${body.brand.tagline ? `- Tagline: ${body.brand.tagline}` : ''}

${mediaContext}

USER REQUEST:
${body.userPrompt}

OUTPUT FORMAT:
- Use [Visual: Clip X - Description] to explicitly mark which visual is shown.
- Write the spoken text as normal paragraphs.
- IMPORTANT: DO NOT use character names (e.g. "CREATOR:", "Speaker:", "Me:"). Just write the spoken words directly.
- Ensure the spoken text creates a strong narrative connection with the described visuals.
- Return just the spoken script. Do not include any other text.`;

    let script;
    try {
      script = await generateText(client, prompt);
    } catch (error) {
      console.error('Script generation detailed error:', error);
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
    // Remove surrounding quotes if present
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
