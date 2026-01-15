import { NextRequest, NextResponse } from 'next/server';
import { join } from 'path';
import { readFile, writeFile, mkdir } from 'fs/promises';
import { v4 as uuidv4 } from 'uuid';
import { createDirectorTimeline, TimelineSegment } from '@/lib/director';
import { createGoogleAIClient } from '@/lib/google-ai';
import { getProject } from '@/lib/storage'; // Note: Storage is client-side only usually!
// We need to read project from a file or DB. Since this is a local app prototype, 
// we might need to pass the full project data in the request body.

import { sliceAudio, processVideoSegment, concatVideos } from '@/lib/renderer';
import { configureFalClient, generateVideo, uploadImage, uploadFile, generateLipSync } from '@/lib/fal-ai';

// Mock storage read for server-side (since localstorage is browser only)
// In a real app, this would be a DB call.
// For this prototype, we'll expect the client to send the necessary data.

interface RenderMontageRequest {
  projectId: string;
  script: string;
  audioPath: string; // Relative path 'outputs/audio/...'
  mediaAssets: any[];
  characterImagePath: string;
  falApiKey: string;
  googleApiKey: string;
}

export async function POST(request: NextRequest) {
  try {
    const body: RenderMontageRequest = await request.json();
    const { projectId, script, audioPath, mediaAssets, characterImagePath, falApiKey, googleApiKey } = body;

    if (!falApiKey || !googleApiKey) {
      return NextResponse.json({ error: 'API Keys required' }, { status: 400 });
    }

    // 1. Setup Clients
    const genAI = createGoogleAIClient(googleApiKey);
    configureFalClient(falApiKey);

    // 2. Director: Create Timeline
    // Convert Master Audio to WAV for precise seeking/slicing
    const { getMediaDuration } = await import('@/lib/renderer');
    
    // We'll create a temporary WAV version of the master audio
    const fullAudioPath = join(process.cwd(), audioPath);
    const wavAudioPath = join(process.cwd(), 'outputs', 'audio', `${projectId}_master.wav`);
    
    // Use ffmpeg to convert mp3 to wav
    const ffmpeg = (await import('fluent-ffmpeg')).default;
    await new Promise((resolve, reject) => {
        ffmpeg(fullAudioPath)
            .toFormat('wav')
            .on('end', resolve)
            .on('error', reject)
            .save(wavAudioPath);
    });

    const duration = await getMediaDuration(wavAudioPath);
    console.log(`Director Agent working on ${duration}s timeline...`);
    
    const directorOutput = await createDirectorTimeline(genAI, script, duration, mediaAssets);
    const timeline = directorOutput.timeline;

    console.log('Timeline created:', timeline);

    // 3. Asset Production (Parallelize where possible, but serial for safety here)
    const segmentPaths: string[] = [];
    const tempDir = join(process.cwd(), 'outputs', 'temp', projectId);
    await mkdir(tempDir, { recursive: true });

    // Upload character image once
    const charFullPath = join(process.cwd(), characterImagePath);
    const charBuffer = await readFile(charFullPath);
    
    // We will update this URL as we generate new frames
    let currentCharUrl = await uploadImage(charBuffer);
    const { getFirstFrame, getLastFrame } = await import('@/lib/renderer');

    for (let i = 0; i < timeline.length; i++) {
      const segment = timeline[i];
      const segmentDuration = segment.end - segment.start;
      const segmentId = `${i}_${segment.type}`;
      const segmentPath = join(tempDir, `${segmentId}.mp4`);
      const segmentAudioPath = join(tempDir, `${segmentId}_audio.wav`);

      console.log(`Processing Segment ${i + 1}/${timeline.length}: ${segment.type} (${segmentDuration}s)`);

      // Slice audio from WAV master track corresponding to this segment for ALL segments
      // to ensure perfect sync
      await sliceAudio(wavAudioPath, segmentAudioPath, segment.start, segmentDuration);

      if (segment.type === 'a-roll') {
        // Generate A-Roll with Kling
        // Ideally we pass the audio slice for lip sync. 
        // Current fal-ai lib only does text-to-video.
        // We will generate video based on text and assume "dubbing" style for now.
        
        console.log(`Generating A-Roll using character frame: ${currentCharUrl.substring(0, 50)}...`);

        // 1. Generate Base Video (Headshot moving)
        // Determine closest duration (5s or 10s) based on segment length
        // Kling supports '5' or '10'.
        const klingDuration = segmentDuration > 5 ? '10' : '5';
        
        const videoRes = await generateVideo(currentCharUrl, `Talking head, speaking: "${segment.text}"`, {
          duration: klingDuration, 
          aspectRatio: '9:16'
        });

        let currentSegmentVideoUrl = videoRes.videoUrl;

        // 2. Lip Sync Processing
        // We need to slice the audio for this specific segment to sync it.
        try {
            // Upload sliced audio
            const audioBuffer = await readFile(segmentAudioPath);
            const audioUrl = await uploadFile(audioBuffer, 'audio/wav');
            
            console.log(`Applying Lip Sync for segment ${segmentId}...`);
            const syncRes = await generateLipSync(currentSegmentVideoUrl, audioUrl);
            currentSegmentVideoUrl = syncRes.videoUrl;
            
        } catch (syncError) {
            console.warn(`Lip Sync failed for segment ${segmentId}, using raw video:`, syncError);
        }

        // Download video (Synced or Original)
        const vidResponse = await fetch(currentSegmentVideoUrl);
        const vidBuffer = await vidResponse.arrayBuffer();
        const rawVidPath = join(tempDir, `${segmentId}_raw.mp4`);
        await writeFile(rawVidPath, Buffer.from(vidBuffer));

        // Process (Trim to exact segment duration)
        // IMPORTANT: We must ensure we trim from the START (0:00) because LatentSync aligns to start.
        // processVideoSegment already does .setDuration(duration) which effectively keeps 0 to duration.
        // Pass the sliced audio to be merged with video
        await processVideoSegment(rawVidPath, segmentPath, segmentDuration, true, segmentAudioPath);
        
        // Extract the last frame of this segment to use as the start frame for the next A-roll
        // This ensures visual continuity (clothes, position, lighting)
        try {
            // User requested to use the CUT part (segmentPath), not the raw original
            const lastFramePath = await getLastFrame(segmentPath); 
            
            // Re-upload this frame to be the new "currentCharUrl"
            const lastFrameBuffer = await readFile(lastFramePath);
            currentCharUrl = await uploadImage(lastFrameBuffer);
            console.log('Updated character reference frame for next segment.');
        } catch (e) {
            console.warn('Failed to extract/update last frame for continuity:', e);
        }

      } else {
        // B-Roll
        const asset = mediaAssets.find(a => a.id === segment.assetId);
        if (asset) {
          const assetFullPath = join(process.cwd(), asset.path);
          // Process (Trim, Resize, Mute)
          // Pass the sliced audio to be merged with video
          await processVideoSegment(assetFullPath, segmentPath, segmentDuration, false, segmentAudioPath);
        } else {
          console.warn(`Asset ${segment.assetId} not found, skipping or inserting placeholder`);
          // Fallback?
        }
      }

      segmentPaths.push(segmentPath);
    }

    // Safety Gap Filler: Check if video covers full audio duration
    // Calculate precise timeline end from last segment's end property
    let currentVideoDuration = timeline.length > 0 ? timeline[timeline.length - 1].end : 0;
    
    // Check if there is a discrepancy between audio duration and planned video duration
    if (currentVideoDuration < duration) {
        const gap = duration - currentVideoDuration;
        // Use a small threshold (e.g., 0.1s) to avoid filling microscopic gaps
        if (gap > 0.1) {
            console.log(`Detected gap of ${gap.toFixed(3)}s at the end. Filling with B-roll loop.`);
            
            const gapAudioPath = join(tempDir, `gap_filler_audio.wav`);
            await sliceAudio(wavAudioPath, gapAudioPath, currentVideoDuration, gap);

            // Pick a B-roll asset (try to pick a different one if possible, or random)
            // Filter for B-roll assets used in timeline to avoid reusing same if possible? 
            // Or just pick random from available.
            const fillerAsset = mediaAssets.length > 0 
                ? mediaAssets[Math.floor(Math.random() * mediaAssets.length)] 
                : null;

            if (fillerAsset) {
                 const gapSegmentPath = join(tempDir, `gap_filler_${Date.now()}.mp4`);
                 const assetFullPath = join(process.cwd(), fillerAsset.path);
                 
                 // Process asset to fill the gap
                 await processVideoSegment(assetFullPath, gapSegmentPath, gap, false, gapAudioPath);
                 segmentPaths.push(gapSegmentPath);
            } else {
                 console.warn('No B-roll available to fill gap.');
            }
        }
    }

    // 4. Assembly (Stitch & Overlay Audio)
    const finalVideoPath = join(process.cwd(), 'outputs', 'videos', `${projectId}_montage.mp4`);
    console.log('Stitching final montage...');
    
    // We don't pass fullAudioPath anymore because segments have their own audio
    await concatVideos(segmentPaths, finalVideoPath);

    return NextResponse.json({
      videoPath: `outputs/videos/${projectId}_montage.mp4`,
      timeline: directorOutput
    });

  } catch (error) {
    console.error('Render Montage Error:', error);
    return NextResponse.json(
      { error: 'Montage generation failed', details: error instanceof Error ? error.message : 'Unknown' },
      { status: 500 }
    );
  }
}
