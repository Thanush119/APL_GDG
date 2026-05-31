import fs from 'fs';
import path from 'path';
import { extractFrames } from './frameExtractor';
import { analyzeFrames } from './gemini';
import { UmpireAnalysisResponse } from '../types/analysis';

/**
 * Mathematically distributes and selects exactly N frames from the list of all frames.
 * Captures start, progression, peak action, and resolution.
 */
function selectKeyFrames(allFrames: string[], count = 5): string[] {
  if (allFrames.length <= count) {
    return allFrames;
  }
  
  const selected: string[] = [];
  const step = (allFrames.length - 1) / (count - 1);
  
  for (let i = 0; i < count; i++) {
    const index = Math.round(i * step);
    // Ensure we don't duplicate or exceed bounds
    const safeIndex = Math.min(allFrames.length - 1, Math.max(0, index));
    selected.push(allFrames[safeIndex]);
  }
  
  return selected;
}

/**
 * Converts a physical file to a base64 Data URI string.
 */
function fileToBase64DataURI(filePath: string): string {
  const fileBuffer = fs.readFileSync(filePath);
  const base64 = fileBuffer.toString('base64');
  return `data:image/jpeg;base64,${base64}`;
}

/**
 * Main coordinator function that saves, extracts, selects, and runs analysis on a cricket clip.
 */
export async function analyzeVideo(
  videoPath: string,
  eventType: string
): Promise<UmpireAnalysisResponse> {
  let extractedFramePaths: string[] = [];
  let tempDirToClean: string | null = null;
  
  try {
    // 1. Extract frames at 4 FPS
    extractedFramePaths = await extractFrames(videoPath);
    if (extractedFramePaths.length === 0) {
      throw new Error('No frames were successfully extracted from the video.');
    }
    
    // Save the parent directory of the frames for absolute cleanup
    tempDirToClean = path.dirname(extractedFramePaths[0]);

    // 2. Select the most relevant 5 frames
    const selectedFrames = selectKeyFrames(extractedFramePaths, 5);
    console.log(`[VideoAnalyzer] Selected 5 keyframes out of ${extractedFramePaths.length} total frames:`, 
      selectedFrames.map(f => path.basename(f))
    );

    // 3. Convert selected frames to base64 objects (raw for API, and full Data URIs for UI visualization)
    const apiFramesPayload = selectedFrames.map(framePath => {
      const fileBuffer = fs.readFileSync(framePath);
      return {
        data: fileBuffer.toString('base64'),
        mimeType: 'image/jpeg'
      };
    });

    const uiFramesPayload = selectedFrames.map(framePath => fileToBase64DataURI(framePath));

    // 4. Send the frames to Gemini Vision
    const analysisResult = await analyzeFrames(eventType, apiFramesPayload);

    // 5. Clean up frames and temp folder immediately
    cleanupTempFolder(tempDirToClean);

    return {
      success: true,
      result: analysisResult,
      frames: uiFramesPayload
    };
  } catch (error) {
    console.error('[VideoAnalyzer] Orchestration error:', error);
    
    // Attempt cleanup even on failure
    if (tempDirToClean) {
      cleanupTempFolder(tempDirToClean);
    }

    return {
      success: false,
      error: (error as Error).message
    };
  }
}

/**
 * Safely removes the temporary directory and all files inside it.
 */
function cleanupTempFolder(dirPath: string | null) {
  if (!dirPath) return;
  try {
    if (fs.existsSync(dirPath)) {
      fs.rmSync(dirPath, { recursive: true, force: true });
      console.log(`[VideoAnalyzer] Successfully cleaned up temporary frames directory: ${dirPath}`);
    }
  } catch (err) {
    console.error(`[VideoAnalyzer] Error during temporary folder cleanup of ${dirPath}:`, err);
  }
}
