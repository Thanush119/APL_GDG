import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { analyzeVideo } from '@/lib/videoAnalyzer';

// Disable default Next.js bodyParser configuration to handle raw form-data stream
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  let tempVideoPath: string | null = null;
  
  try {
    console.log('[API/Analyze] Analysis request received.');

    // 1. Check API Key first
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.error('[API/Analyze] Error: GEMINI_API_KEY is not defined.');
      return NextResponse.json(
        { 
          success: false, 
          error: 'GEMINI_API_KEY is not configured on the server. Please add it to your .env file.' 
        },
        { status: 500 }
      );
    }

    // 2. Parse Form Data
    const formData = await req.formData();
    const file = formData.get('video') as File | null;
    const eventType = formData.get('eventType') as string | null;

    if (!file) {
      return NextResponse.json(
        { success: false, error: 'No video file was uploaded.' },
        { status: 400 }
      );
    }

    if (!eventType) {
      return NextResponse.json(
        { success: false, error: 'No umpire decision event type was selected.' },
        { status: 400 }
      );
    }

    // 3. File Validation
    const allowedExtensions = ['.mp4', '.mov', '.avi'];
    const fileExtension = path.extname(file.name).toLowerCase();
    const mimeType = file.type.toLowerCase();
    
    const isAllowedType = 
      allowedExtensions.includes(fileExtension) || 
      mimeType.startsWith('video/mp4') || 
      mimeType.startsWith('video/quicktime') || 
      mimeType.startsWith('video/x-msvideo') || 
      mimeType.startsWith('video/avi');

    if (!isAllowedType) {
      return NextResponse.json(
        { 
          success: false, 
          error: `Invalid file format "${fileExtension || mimeType}". Only MP4, MOV, and AVI cricket clips are supported.` 
        },
        { status: 400 }
      );
    }

    // Validate size limit (25MB)
    const maxSizeBytes = 25 * 1024 * 1024;
    if (file.size > maxSizeBytes) {
      return NextResponse.json(
        { 
          success: false, 
          error: `Video file is too large (${(file.size / (1024 * 1024)).toFixed(1)}MB). Please upload a clip smaller than 25MB.` 
        },
        { status: 400 }
      );
    }

    // 4. Save video stream to standard temporary system location
    const tempDir = os.tmpdir();
    const safeExtension = fileExtension || '.mp4';
    const uniqueFileName = `umpire-upload-${Date.now()}-${Math.random().toString(36).substring(7)}${safeExtension}`;
    tempVideoPath = path.join(tempDir, uniqueFileName);

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    fs.writeFileSync(tempVideoPath, buffer);

    console.log(`[API/Analyze] Uploaded file saved to: ${tempVideoPath} (${(file.size / (1024 * 1024)).toFixed(2)} MB)`);

    // 5. Orchestrate analysis
    const analysisResponse = await analyzeVideo(tempVideoPath, eventType);

    // 6. Clean up temporary video file
    cleanupFile(tempVideoPath);

    if (!analysisResponse.success) {
      return NextResponse.json(analysisResponse, { status: 422 });
    }

    return NextResponse.json(analysisResponse, { status: 200 });

  } catch (error) {
    console.error('[API/Analyze] Critical server crash:', error);
    
    // Ensure temporary video file is deleted in case of unhandled error
    if (tempVideoPath) {
      cleanupFile(tempVideoPath);
    }

    return NextResponse.json(
      { success: false, error: `Internal Server Error: ${(error as Error).message}` },
      { status: 500 }
    );
  }
}

/**
 * Safely removes a file from the disk.
 */
function cleanupFile(filePath: string) {
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      console.log(`[API/Analyze] Successfully deleted temp upload file: ${filePath}`);
    }
  } catch (err) {
    console.error(`[API/Analyze] Failed to delete temp video file at ${filePath}:`, err);
  }
}
