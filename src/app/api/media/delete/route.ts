import { NextRequest, NextResponse } from 'next/server';
import { unlink } from 'fs/promises';
import { join } from 'path';

export async function POST(request: NextRequest) {
  try {
    const { id } = await request.json();

    if (!id) {
      return NextResponse.json({ error: 'Asset ID is required' }, { status: 400 });
    }

    const uploadDir = join(process.cwd(), 'outputs', 'media');

    // Attempt to delete associated files
    // We don't know exact extension for video, so we might need to search or try common ones.
    // Or we assume the client passed the full filename? No, client passes ID.
    // Let's try to find files starting with ID.
    const fs = require('fs');
    const files = fs.readdirSync(uploadDir);
    
    const filesToDelete = files.filter((f: string) => f.startsWith(id));
    
    if (filesToDelete.length === 0) {
        return NextResponse.json({ error: 'Asset not found' }, { status: 404 });
    }

    await Promise.all(filesToDelete.map((f: string) => unlink(join(uploadDir, f))));

    return NextResponse.json({ success: true, deleted: filesToDelete });

  } catch (error) {
    console.error('Delete asset error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
