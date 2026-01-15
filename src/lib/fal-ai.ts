import { fal } from '@fal-ai/client';

export function configureFalClient(apiKey: string): void {
  fal.config({ credentials: apiKey });
}

export async function uploadFile(fileBuffer: Buffer, mimeType: string): Promise<string> {
  const blob = new Blob([new Uint8Array(fileBuffer)], { type: mimeType });
  const url = await fal.storage.upload(blob);
  return url;
}

export async function uploadImage(imageBuffer: Buffer, mimeType: string = 'image/png'): Promise<string> {
  return uploadFile(imageBuffer, mimeType);
}

export async function generateLipSync(
  videoUrl: string,
  audioUrl: string
): Promise<{ videoUrl: string }> {
  try {
    // Using LatentSync for lip synchronization
    const result = await fal.subscribe('fal-ai/latentsync', {
      input: {
        video_url: videoUrl,
        audio_url: audioUrl,
      },
    });

    const output = result as {
      video?: { url: string };
      url?: string;
      data?: { video?: { url: string } }; // Some fal models wrap in data
    };

    const syncedVideoUrl = output.video?.url || output.url || output.data?.video?.url;

    if (!syncedVideoUrl) {
      console.error('Lip Sync Response Dump:', JSON.stringify(result, null, 2));
      throw new Error('No video URL in lip-sync response');
    }

    return { videoUrl: syncedVideoUrl };
  } catch (error) {
    console.error('Lip sync failed:', error);
    // Fallback: return original video if sync fails, so we don't break the whole flow
    return { videoUrl }; 
  }
}

export interface VideoGenerationOptions {
  duration?: '5' | '10';
  aspectRatio?: '16:9' | '9:16' | '1:1';
  negativePrompt?: string;
  cfgScale?: number;
}

export interface VideoGenerationResult {
  videoUrl: string;
  durationSeconds: number;
}

export async function generateVideo(
  imageUrl: string,
  prompt: string,
  options: VideoGenerationOptions = {}
): Promise<VideoGenerationResult> {
  try {
    const input: Record<string, unknown> = {
      prompt,
      image_url: imageUrl,
      duration: options.duration || '5',
      aspect_ratio: options.aspectRatio || '9:16',
      // We handle audio separately via ElevenLabs + LatentSync
      generate_audio: false, 
    };

    if (options.negativePrompt) {
      input.negative_prompt = options.negativePrompt;
    }

    if (options.cfgScale !== undefined) {
      input.cfg_scale = options.cfgScale;
    }

    const result = await fal.subscribe('fal-ai/kling-video/v2.6/pro/image-to-video', { input });

    // Response is wrapped in data property
    const output = result as {
      data?: { video?: { url: string }; duration?: number };
      video?: { url: string };
      duration?: number;
    };

    // Handle both response formats (with and without data wrapper)
    const videoUrl = output.data?.video?.url || output.video?.url;
    const duration = output.data?.duration || output.duration;

    if (!videoUrl) {
      throw new Error(`No video URL in response: ${JSON.stringify(result).substring(0, 500)}`);
    }

    return {
      videoUrl,
      durationSeconds: duration || (options.duration === '10' ? 10 : 5),
    };
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Video generation failed: ${error.message}`);
    }
    throw new Error('Video generation failed: Unknown error');
  }
}
