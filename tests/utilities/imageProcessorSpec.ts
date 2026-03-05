import path from 'path';
import fs from 'fs';
import {
  resizeImage,
  getCachedThumb,
  THUMB_DIR,
} from '../../src/utilities/imageProcessor';

describe('imageProcessor utility', () => {
  // Paths used across tests
  const validFilename = 'fjord';
  const thumbPath = path.join(THUMB_DIR, `${validFilename}_50x50.jpg`);

  // Clean up the specific test thumbnail before each run
  beforeAll(() => {
    if (fs.existsSync(thumbPath)) {
      fs.unlinkSync(thumbPath);
    }
  });

  describe('resizeImage()', () => {
    it('should resize a valid image and return the output path', async () => {
      const result = await resizeImage(validFilename, 50, 50);
      expect(result).toContain('fjord_50x50.jpg');
      expect(fs.existsSync(result)).toBeTrue();
    });

    it('should throw an error when the image file does not exist', async () => {
      await expectAsync(
        resizeImage('does_not_exist', 100, 100),
      ).toBeRejectedWithError();
    });

    it('should create the thumbs directory if it does not exist', async () => {
      expect(fs.existsSync(THUMB_DIR)).toBeTrue();
    });
  });

  describe('getCachedThumb()', () => {
    it('should return the path when a cached thumbnail exists', async () => {
      // Ensure the thumbnail has been created by resizeImage
      await resizeImage(validFilename, 50, 50);
      const result = getCachedThumb(validFilename, 50, 50);
      expect(result).not.toBeNull();
      expect(result).toContain('fjord_50x50.jpg');
    });

    it('should return null when no cached thumbnail exists', () => {
      const result = getCachedThumb('santamonica', 9999, 9999);
      expect(result).toBeNull();
    });
  });
});
