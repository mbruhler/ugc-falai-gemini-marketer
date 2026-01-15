import { NextRequest, NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { v4 as uuidv4 } from 'uuid';
import { MediaAsset } from '@/types';
import { createGoogleAIClient, uploadFile, analyzeVideo } from '@/lib/google-ai';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const googleApiKey = formData.get('googleApiKey') as string | null;

    if (!file) {
      return NextResponse.json(
        { error: 'No file uploaded' },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Ensure upload directory exists
    const uploadDir = join(process.cwd(), 'outputs', 'media');
    await mkdir(uploadDir, { recursive: true });

    // Generate unique filename
    const assetId = uuidv4();
    const extension = file.name.split('.').pop() || 'mp4';
    const filename = `${assetId}.${extension}`;
    const filePath = join(uploadDir, filename);
    const relativePath = `outputs/media/${filename}`;

    // Write file to disk
    await writeFile(filePath, buffer);

    let description = 'Oczekiwanie na analizę...';

    // Perform AI analysis if API key is provided
    if (googleApiKey) {
      try {
        const client = createGoogleAIClient(googleApiKey);
        
        // Upload to Google AI
        const uploadResult = await uploadFile(client, buffer, file.type);
        
        // Analyze video
        // Note: In production, this might need polling if processing takes time
        // but for short clips and 1.5 Pro it's often fast enough or we wait slightly
        // For very large files, this should be a background job.
        
        // Wait a brief moment for file processing if needed (Google API usually handles this)
        // analyzeVideo checks for active state internally or fails gracefully
        description = await analyzeVideo(client, uploadResult.uri, uploadResult.mimeType, uploadResult.name);
        
      } catch (aiError) {
        console.error('AI Analysis failed:', aiError);
        description = 'Analiza AI nie powiodła się';
      }
    }

    // Create asset object
    const asset: MediaAsset = {
      id: assetId,
      filename: file.name,
      path: relativePath,
      mimeType: file.type,
      createdAt: Date.now(),
      description, 
    };

    // Save metadata to JSON file for reuse
    const metadataPath = join(uploadDir, `${assetId}.json`);
    await writeFile(metadataPath, JSON.stringify(asset, null, 2));

    return NextResponse.json({ asset });

  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
