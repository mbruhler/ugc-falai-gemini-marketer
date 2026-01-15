import ffmpeg from 'fluent-ffmpeg';
import { join } from 'path';
import { existsSync, mkdirSync } from 'fs';

// Use system ffmpeg
// ffmpeg.setFfmpegPath(ffmpegInstaller.path);

export async function getMediaDuration(path: string): Promise<number> {
  return new Promise((resolve, reject) => {
    ffmpeg.ffprobe(path, (err, metadata) => {
      if (err) reject(err);
      else resolve(metadata.format.duration || 0);
    });
  });
}

export async function getFirstFrame(videoPath: string): Promise<string> {
    const fs = require('fs');
    const path = require('path');
    const screenshotPath = path.join(path.dirname(videoPath), `frame_${Date.now()}.jpg`);
    
    return new Promise((resolve, reject) => {
        ffmpeg(videoPath)
        .screenshots({
            timestamps: [0], // 0 seconds
            filename: path.basename(screenshotPath),
            folder: path.dirname(screenshotPath),
            size: '1080x1920'
        })
        .on('end', () => {
            // Read into base64 or upload? Kling needs URL.
            // For now let's assume we upload this later.
            resolve(screenshotPath);
        })
        .on('error', reject);
    });
}

export async function getLastFrame(videoPath: string): Promise<string> {
    const fs = require('fs');
    const path = require('path');
    const screenshotPath = path.join(path.dirname(videoPath), `last_frame_${Date.now()}.jpg`);
    
    // Get duration first to know where to seek
    const duration = await getMediaDuration(videoPath);
    // Seek slightly before end to ensure we get a frame
    const timestamp = Math.max(0, duration - 0.1);

    return new Promise((resolve, reject) => {
        ffmpeg(videoPath)
        .screenshots({
            timestamps: [timestamp],
            filename: path.basename(screenshotPath),
            folder: path.dirname(screenshotPath),
            size: '1080x1920'
        })
        .on('end', () => resolve(screenshotPath))
        .on('error', reject);
    });
}

export async function sliceAudio(
  inputFile: string,
  outputFile: string,
  start: number,
  duration: number
): Promise<string> {
  return new Promise((resolve, reject) => {
    ffmpeg(inputFile)
      .inputOptions([`-ss ${start}`]) // Fast seek input
      .setDuration(duration)
      .output(outputFile)
      .on('end', () => resolve(outputFile))
      .on('error', (err) => reject(err))
      .run();
  });
}

export async function processVideoSegment(
  inputFile: string,
  outputFile: string,
  duration: number,
  isARoll: boolean,
  audioFile?: string
): Promise<string> {
  return new Promise((resolve, reject) => {
    let command = ffmpeg(inputFile);

    // Force 9:16 aspect ratio and scale
    // If it's B-roll, we might need to crop/scale to fill
    // If it's A-roll (from Kling), it should already be correct, but good to ensure consistency
    
    command
      .videoFilters([
        `scale=1080:1920:force_original_aspect_ratio=increase`,
        `crop=1080:1920`,
        // `scale=1080:1920`, // Simple scale if aspect ratio is already close
      ])
      .setDuration(duration)
      // Ensure frame rate consistency
      .outputOptions(['-r 30']);

    // Handle Audio
    if (audioFile) {
      // Use provided audio file (e.g. sliced segment)
      command
        .input(audioFile)
        .outputOptions([
          '-map 0:v', // Video from input 0 (video file)
          '-map 1:a', // Audio from input 1 (audio file)
          '-c:a aac', // Ensure audio is AAC encoded
          '-shortest' // Ensure we don't overrun if one is longer
        ]);
    } else if (!isARoll) {
      // If B-roll and no audio provided, mute it
      command.noAudio();
    }
    // If A-roll and no audioFile provided, keep original audio (embedded in video)

    command
      .output(outputFile)
      .on('end', () => resolve(outputFile))
      .on('error', (err) => reject(err))
      .run();
  });
}

export async function concatVideos(
  videoPaths: string[],
  outputFile: string
): Promise<string> {
  // Create a temporary list file for ffmpeg concat
  const listFileName = outputFile + '.txt';
  const fs = require('fs');
  const fileContent = videoPaths.map(path => `file '${path}'`).join('\n');
  fs.writeFileSync(listFileName, fileContent);

  return new Promise((resolve, reject) => {
    let command = ffmpeg();

    command
      .input(listFileName)
      .inputOptions(['-f concat', '-safe 0'])
      // Re-encode audio to ensure consistency, copy video if possible
      .outputOptions([
        '-c:v copy', 
        '-c:a aac'
      ]);

    command
      .output(outputFile)
      .on('end', () => {
        // Cleanup list file
        try { fs.unlinkSync(listFileName); } catch (e) {}
        resolve(outputFile);
      })
      .on('error', (err) => {
        try { fs.unlinkSync(listFileName); } catch (e) {}
        reject(err);
      })
      .run();
  });
}
