import { NextRequest, NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { v4 as uuidv4 } from 'uuid';
import { generateSpeech } from '@/lib/elevenlabs';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { text, apiKey, projectId } = body;

    if (!text) {
      return NextResponse.json(
        { error: 'Text is required' },
        { status: 400 }
      );
    }

    if (!apiKey) {
      return NextResponse.json(
        { error: 'ElevenLabs API Key is required' },
        { status: 400 }
      );
    }

    if (!projectId) {
      return NextResponse.json(
        { error: 'Project ID is required' },
        { status: 400 }
      );
    }

    // Clean text: Remove content in square brackets [], parentheticals (), headers, and speaker labels
    const cleanText = text
      .split('\n')
      .map((line: string) => line.trim())
      .filter((line: string) => {
        if (!line) return false;
        // Filter out Visuals and Timecodes lines
        if (line.startsWith('[') || line.startsWith('(')) return false;
        // Filter out Markdown Headers
        if (line.startsWith('#')) return false;
        // Filter out "Visual:" lines
        if (line.toLowerCase().startsWith('visual:')) return false;
        // Filter out Script Headers
        if (line.toUpperCase().includes('SCRIPT')) return false;
        
        // Filter out Speaker labels
        // Matches: **CREATOR:**, CREATOR:, **Creator (Voiceover):**, Creator:
        const speakerRegex = /^(\*\*|)?(CREATOR|NARRATOR|SPEAKER|VOICEOVER|HOST|CLIENT)(\s*\(.*?\))?:?(\*\*|)?$/i;
        if (speakerRegex.test(line)) return false;

        return true;
      })
      .map((line: string) => {
        // Remove internal stage directions [laughs] or (excited) within a line
        let l = line.replace(/\[.*?\]/g, '').replace(/\(.*?\)/g, '').trim();
        
        // Remove "Visual:" prefix if it exists inline
        l = l.replace(/Visual:.*$/i, '').trim();

        // Remove surrounding quotes often found in scripts
        if ((l.startsWith('"') && l.endsWith('"')) || (l.startsWith("'") && l.endsWith("'"))) {
          l = l.slice(1, -1);
        }
        return l;
      })
      .filter((line: string) => line.length > 0) // Remove lines that became empty
      .join(' '); // Join with space for continuous flow

    if (!cleanText) {
       return NextResponse.json(
        { error: 'No spoken text found after cleaning stage directions' },
        { status: 400 }
      );
    }

    // Generate audio
    const { audioBuffer, durationSeconds, wordTimestamps } = await generateSpeech(apiKey, cleanText);

    // Save audio file
    const audioDir = join(process.cwd(), 'outputs', 'audio');
    await mkdir(audioDir, { recursive: true });

    const filename = `${projectId}.mp3`;
    const filePath = join(audioDir, filename);
    const relativePath = `outputs/audio/${filename}`;

    await writeFile(filePath, Buffer.from(audioBuffer));

    return NextResponse.json({
      audioPath: relativePath,
      durationSeconds,
      wordTimestamps,
    });

  } catch (error) {
    console.error('Generate audio error:', error);
    return NextResponse.json(
      {
        error: 'Audio generation failed',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
