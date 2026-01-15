import { MediaAsset } from '@/types';
import { GoogleGenAI } from '@google/genai';
import { generateText } from './google-ai';

export interface TimelineSegment {
  type: 'a-roll' | 'b-roll';
  start: number;
  end: number;
  text?: string; // For A-roll lip sync context
  assetId?: string; // For B-roll
  description?: string; // Reasoning
}

export interface DirectorOutput {
  timeline: TimelineSegment[];
  reasoning: string;
}

export async function createDirectorTimeline(
  client: GoogleGenAI,
  script: string,
  duration: number,
  assets: MediaAsset[]
): Promise<DirectorOutput> {
  // If no assets, return simple A-roll
  if (!assets || assets.length === 0) {
    return {
      timeline: [{ type: 'a-roll', start: 0, end: duration, text: script }],
      reasoning: 'No B-roll available, using full A-roll.',
    };
  }

  const assetDescriptions = assets.map(a => 
    `- ID: ${a.id}, Description: ${a.description || 'Generic product shot'}, Duration: N/A`
  ).join('\n');

  const prompt = `
    You are a professional Video Editor and Director.
    Create a dynamic Edit Decision List (Timeline) for a ${Math.ceil(duration)}s short video.
    
    SCRIPT: "${script}"
    TOTAL DURATION: ${duration} seconds.
    
    AVAILABLE B-ROLL ASSETS:
    ${assetDescriptions}
    
    INSTRUCTIONS:
    1. The video MUST start with A-ROLL (Avatar speaking) for the first 2-4 seconds.
    2. Use B-ROLL to visualize what is being said in the middle.
    3. End with A-ROLL (Avatar) for the Call to Action.
    4. Keep cuts dynamic (every 2-5 seconds).
    5. Ensure the total duration matches exactly ${duration}s.
    6. LIMIT A-ROLL USAGE: Max 1 A-roll segments in total. Prioritize B-roll.
    7. A-ROLL segments MUST NOT exceed 9 seconds (to fit within generation limits).
    
    OUTPUT FORMAT (JSON ONLY):
    {
      "reasoning": "Brief explanation of the edit strategy",
      "timeline": [
        { "type": "a-roll", "start": 0, "end": 3.5, "text": "..." },
        { "type": "b-roll", "start": 3.5, "end": 7.0, "assetId": "..." },
        { "type": "b-roll", "start": 7.0, "end": ${duration}, "assetId": "..." }
      ]
    }
  `;

  try {
    const response = await generateText(client, prompt, {
      model: 'gemini-3-pro-preview', // Strong reasoning for directing
      maxTokens: 1000,
    });

    // Extract JSON from response
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Failed to parse Director JSON response');
    }

    const result = JSON.parse(jsonMatch[0]);
    return result as DirectorOutput;

  } catch (error) {
    console.error('Director Agent failed:', error);
    // Fallback simple timeline
    return {
      reasoning: 'Fallback: Simple sandwich edit.',
      timeline: [
        { type: 'a-roll', start: 0, end: 3, text: '' },
        { type: 'b-roll', start: 3, end: duration - 3, assetId: assets[0].id },
        { type: 'a-roll', start: duration - 3, end: duration, text: '' }
      ]
    };
  }
}
