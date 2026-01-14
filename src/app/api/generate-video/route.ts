import { NextRequest, NextResponse } from 'next/server';
import { configureFalClient, generateVideo, uploadImage } from '@/lib/fal-ai';
import { writeFile, mkdir, readFile } from 'fs/promises';
import { join } from 'path';

interface GenerateVideoRequest {
  characterImagePath: string;
  script: string;
  duration?: '5' | '10';
  aspectRatio?: '16:9' | '9:16' | '1:1';
  prompt?: string;
  projectId: string;
  falApiKey: string;
}

export async function POST(request: NextRequest) {
  try {
    const body: GenerateVideoRequest = await request.json();

    if (!body.characterImagePath) {
      return NextResponse.json(
        { error: 'Character image path is required' },
        { status: 400 }
      );
    }

    if (!body.script) {
      return NextResponse.json(
        { error: 'Script is required' },
        { status: 400 }
      );
    }

    if (!body.projectId) {
      return NextResponse.json(
        { error: 'Project ID is required' },
        { status: 400 }
      );
    }

    if (!body.falApiKey) {
      return NextResponse.json(
        { error: 'FAL API Key is required' },
        { status: 400 }
      );
    }

    // Configure FAL client
    configureFalClient(body.falApiKey);

    // Read and upload the character image to fal.ai storage
    let imageUrl: string;
    try {
      const imagePath = join(process.cwd(), body.characterImagePath);
      const imageBuffer = await readFile(imagePath);
      imageUrl = await uploadImage(imageBuffer);
      console.log('Uploaded image URL:', imageUrl);
    } catch (error) {
      return NextResponse.json(
        {
          error: 'Failed to upload character image',
          details: error instanceof Error ? error.message : 'Unknown error'
        },
        { status: 400 }
      );
    }

    // Generate video with audio using Kling
    let videoResult;
    try {
      // Use provided prompt or fallback to default
      const videoPrompt = body.prompt || `A person speaks directly to the camera and says: "${body.script}"`;

      videoResult = await generateVideo(imageUrl, videoPrompt, {
        duration: body.duration || '5',
        aspectRatio: body.aspectRatio || '9:16',
        negativePrompt: 'blur, distort, low quality, watermark',
      });
    } catch (error) {
      return NextResponse.json(
        {
          error: 'Video generation failed',
          details: error instanceof Error ? error.message : 'Unknown error'
        },
        { status: 500 }
      );
    }

    // Download and save the video file
    const videoPath = `outputs/videos/${body.projectId}.mp4`;
    const fullPath = join(process.cwd(), videoPath);

    try {
      const outputDir = join(process.cwd(), 'outputs', 'videos');
      await mkdir(outputDir, { recursive: true });

      // Fetch the video from the URL
      const videoResponse = await fetch(videoResult.videoUrl);
      if (!videoResponse.ok) {
        throw new Error('Failed to download video');
      }

      const videoBuffer = await videoResponse.arrayBuffer();
      await writeFile(fullPath, Buffer.from(videoBuffer));
    } catch (error) {
      console.error('Failed to save video:', error);
      // Return the URL even if file save fails
    }

    return NextResponse.json({
      videoPath,
      videoUrl: videoResult.videoUrl,
      durationSeconds: videoResult.durationSeconds,
    });
  } catch (error) {
    console.error('Generate video error:', error);
    return NextResponse.json(
      {
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
