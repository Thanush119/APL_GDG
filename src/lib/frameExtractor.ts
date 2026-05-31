import path from 'path';
import fs from 'fs';
import os from 'os';
import ffmpeg from './ffmpeg';

/**
 * Extracts frames from a video file at 4 FPS (1 frame every 0.25 seconds).
 * Returns an array of paths to the extracted image files.
 */
export async function extractFrames(videoPath: string): Promise<string[]> {
  return new Promise((resolve, reject) => {
    try {
      // Create a unique temporary directory for this video's frames
      const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'umpire-frames-'));
      
      console.log(`[FrameExtractor] Extracting frames at 4 FPS to: ${tempDir}`);
      
      // Execute FFmpeg extraction
      ffmpeg(videoPath)
        .outputOptions([
          '-vf', 'fps=4',
          '-q:v', '2' // High-quality JPEG setting
        ])
        .output(path.join(tempDir, 'frame_%04d.jpg'))
        .on('end', () => {
          try {
            // Read extracted frames and sort them sequentially
            const files = fs.readdirSync(tempDir)
              .filter(file => file.endsWith('.jpg'))
              .sort((a, b) => {
                const numA = parseInt(a.replace('frame_', '').replace('.jpg', ''), 10);
                const numB = parseInt(b.replace('frame_', '').replace('.jpg', ''), 10);
                return numA - numB;
              })
              .map(file => path.join(tempDir, file));
            
            console.log(`[FrameExtractor] Successfully extracted ${files.length} frames.`);
            resolve(files);
          } catch (err) {
            reject(new Error(`Failed to list extracted frames: ${(err as Error).message}`));
          }
        })
        .on('error', (err) => {
          console.error('[FrameExtractor] FFmpeg process error:', err);
          reject(new Error(`FFmpeg frame extraction failed: ${err.message}`));
        })
        .run();
    } catch (err) {
      console.error('[FrameExtractor] Init error:', err);
      reject(new Error(`Failed to initialize frame extractor: ${(err as Error).message}`));
    }
  });
}
