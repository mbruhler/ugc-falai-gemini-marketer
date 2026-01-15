export interface Voice {
  voice_id: string;
  name: string;
  preview_url: string;
}

export interface TextToSpeechOptions {
  voiceId?: string;
  modelId?: string;
  stability?: number;
  similarityBoost?: number;
}

const DEFAULT_VOICE_ID = '21m00Tcm4TlvDq8ikWAM'; // Rachel
const DEFAULT_MODEL_ID = 'eleven_multilingual_v2';

export async function getVoices(apiKey: string): Promise<Voice[]> {
  try {
    const response = await fetch('https://api.elevenlabs.io/v1/voices', {
      headers: {
        'xi-api-key': apiKey,
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch voices: ${response.statusText}`);
    }

    const data = await response.json();
    return data.voices.map((v: any) => ({
      voice_id: v.voice_id,
      name: v.name,
      preview_url: v.preview_url,
    }));
  } catch (error) {
    console.error('Error fetching voices:', error);
    throw error;
  }
}

export async function generateSpeech(
  apiKey: string,
  text: string,
  options: TextToSpeechOptions = {}
): Promise<{ audioBuffer: ArrayBuffer; durationSeconds: number; wordTimestamps?: any }> {
  const voiceId = options.voiceId || DEFAULT_VOICE_ID;
  const modelId = options.modelId || DEFAULT_MODEL_ID;

  try {
    // We request timestamps to help with synchronization later
    const response = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}/with-timestamps`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'xi-api-key': apiKey,
        },
        body: JSON.stringify({
          text,
          model_id: modelId,
          voice_settings: {
            stability: options.stability || 0.5,
            similarity_boost: options.similarityBoost || 0.75,
          },
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`ElevenLabs API Error: ${errorText}`);
    }

    const data = await response.json();
    
    // The response from /with-timestamps is a JSON containing audio_base64 and alignment info
    const audioBase64 = data.audio_base64;
    const alignment = data.alignment; // characters, character_start_times_seconds, character_end_times_seconds

    // Convert base64 to buffer
    const binaryString = atob(audioBase64);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    const audioBuffer = bytes.buffer;

    // Estimate duration from the last timestamp
    const durationSeconds = alignment.character_end_times_seconds 
      ? alignment.character_end_times_seconds[alignment.character_end_times_seconds.length - 1]
      : 0;

    return {
      audioBuffer,
      durationSeconds,
      wordTimestamps: alignment // We can process this into word-level timestamps later if needed
    };

  } catch (error) {
    console.error('Error generating speech:', error);
    // Fallback for standard endpoint if timestamps fail or model doesn't support it
    // But for montage we really need timestamps.
    throw error;
  }
}
