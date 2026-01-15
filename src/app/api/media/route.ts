import { NextResponse } from 'next/server';
import { readdir, readFile } from 'fs/promises';
import { join } from 'path';
import { MediaAsset } from '@/types';

export async function GET() {
  try {
    const uploadDir = join(process.cwd(), 'outputs', 'media');
    
    // Check if directory exists
    try {
      await readdir(uploadDir);
    } catch (e) {
      // Directory doesn't exist yet, return empty list
      return NextResponse.json({ assets: [] });
    }

    const files = await readdir(uploadDir);
    
    // 1. Map all JSON files
    const jsonFiles = files.filter(file => file.endsWith('.json'));
    const assetsMap = new Map<string, MediaAsset>();

    for (const file of jsonFiles) {
      try {
        const filePath = join(uploadDir, file);
        const content = await readFile(filePath, 'utf-8');
        const asset = JSON.parse(content);
        if (asset.id && asset.path) {
            assetsMap.set(asset.id, asset);
        }
      } catch (err) {
        console.warn(`Failed to parse media metadata: ${file}`, err);
      }
    }

    // 2. Find "orphan" video files (uploaded before we started saving JSONs)
    const videoExtensions = ['.mp4', '.mov', '.webm'];
    const videoFiles = files.filter(file => videoExtensions.some(ext => file.toLowerCase().endsWith(ext)));

    for (const file of videoFiles) {
        // Filename format is usually UUID.ext
        const id = file.split('.')[0];
        
        // If we don't have a JSON for this ID, create a basic entry
        if (!assetsMap.has(id)) {
            const stats = await import('fs/promises').then(fs => fs.stat(join(uploadDir, file)));
            
            const asset: MediaAsset = {
                id: id,
                filename: file, // We lost the original filename, so use current
                path: `outputs/media/${file}`,
                mimeType: file.endsWith('.mov') ? 'video/quicktime' : 'video/mp4',
                createdAt: stats.birthtimeMs,
                description: 'Legacy upload (No AI analysis)',
                selected: false
            };
            assetsMap.set(id, asset);
        }
    }
    
    const assets = Array.from(assetsMap.values());
    
    // Sort by newest first
    assets.sort((a, b) => b.createdAt - a.createdAt);

    return NextResponse.json({ assets });
  } catch (error) {
    console.error('Fetch media library error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
