import sharp from 'sharp';
import path from 'path';
import fs from 'fs';

/** Paths for source images and cached thumbnails */
export const FULL_DIR = path.resolve(process.cwd(), 'assets/full');
export const THUMB_DIR = path.resolve(process.cwd(), 'assets/thumbs');

//  Resizes an image from the full directory and saves it to the thumbs directory.
//  Returns the absolute path of the output file.

export async function resizeImage(
  filename: string,
  width: number,
  height: number,
): Promise<string> {
  const inputPath = path.join(FULL_DIR, `${filename}.jpg`);
  const outputPath = path.join(THUMB_DIR, `${filename}_${width}x${height}.jpg`);

  // Verify source image exists
  if (!fs.existsSync(inputPath)) {
    throw new Error(`Image "${filename}" not found in full directory.`);
  }

  // Ensure thumbs directory exists
  if (!fs.existsSync(THUMB_DIR)) {
    fs.mkdirSync(THUMB_DIR, { recursive: true });
  }

  // Resize and save using Sharp
  await sharp(inputPath).resize(width, height).jpeg().toFile(outputPath);

  return outputPath;
}

//  Checks whether a cached thumbnail already exists for the given parameters.

export function getCachedThumb(
  filename: string,
  width: number,
  height: number,
): string | null {
  const thumbPath = path.join(THUMB_DIR, `${filename}_${width}x${height}.jpg`);
  return fs.existsSync(thumbPath) ? thumbPath : null;
}
