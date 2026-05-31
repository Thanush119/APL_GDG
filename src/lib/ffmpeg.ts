import path from 'path';
import fs from 'fs';
import ffmpeg from 'fluent-ffmpeg';
import ffmpegPath from 'ffmpeg-static';

// Define the binary filename depending on operating system
const isWindows = process.platform === 'win32';
const binaryName = isWindows ? 'ffmpeg.exe' : 'ffmpeg';

// Retrieve the physical path within the project root node_modules directory
const projectRootBinaryPath = path.join(process.cwd(), 'node_modules', 'ffmpeg-static', binaryName);

let resolvedPath = '';

if (fs.existsSync(projectRootBinaryPath)) {
  resolvedPath = projectRootBinaryPath;
  console.log('[FFmpeg] Successfully resolved static binary via absolute project root path:', resolvedPath);
} else {
  // If absolute path does not exist, fall back to the statically imported module path
  resolvedPath = ffmpegPath || '';
  console.log('[FFmpeg] Resolved static binary via module import mapping:', resolvedPath);
}

if (resolvedPath && fs.existsSync(resolvedPath)) {
  ffmpeg.setFfmpegPath(resolvedPath);
  console.log('[FFmpeg] Successfully configured fluent-ffmpeg with binary path:', resolvedPath);
} else {
  console.warn('[FFmpeg] Fatal Warning: Static ffmpeg binary could not be located. Falling back to global PATH binary.');
}

export default ffmpeg;
