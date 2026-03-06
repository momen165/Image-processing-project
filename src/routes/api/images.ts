import { Router, Request, Response } from 'express';
import { resizeImage, getCachedThumb } from '../../utilities/imageProcessor';

const imageRouter: Router = Router();

/**
 * GET /api/images?filename=<name>&width=<w>&height=<h>
 *
 * Returns a resized version of the requested image.
 * If a cached thumbnail already exists, it is served directly.
 * Otherwise, the image is resized with Sharp, cached, then served.
 */
imageRouter.get('/', async (req: Request, res: Response): Promise<void> => {
  const { filename, width, height } = req.query;

  //Validation
  if (!filename) {
    res
      .status(400)
      .json({ error: 'Missing required query parameter: filename.' });
    return;
  }

  if (!width && !height) {
    res
      .status(400)
      .json({ error: 'Missing required query parameters: width and height.' });
    return;
  }

  if (!width) {
    res.status(400).json({ error: 'Missing required query parameter: width.' });
    return;
  }

  if (!height) {
    res
      .status(400)
      .json({ error: 'Missing required query parameter: height.' });
    return;
  }

  // Filename must contain only letters (a–z, A–Z)
  const filenameStr = filename as string;
  const isValidFilename =
    filenameStr.length > 0 &&
    filenameStr
      .split('')
      .every((c) => (c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z'));
  if (!isValidFilename) {
    res.status(400).json({
      error:
        'Invalid filename. Filename must contain letters only (e.g. "fjord").',
    });
    return;
  }

  // Use Number() to parse width/height — returns NaN for values like "600cxz" or "500f"
  const parsedWidth = Number(width as string);
  const parsedHeight = Number(height as string);

  if (!Number.isInteger(parsedWidth) || !Number.isInteger(parsedHeight)) {
    res.status(400).json({
      error:
        'Width and height must be positive integers (e.g. width=600&height=400).',
    });
    return;
  }

  if (parsedWidth <= 0 || parsedHeight <= 0) {
    res
      .status(400)
      .json({ error: 'Width and height must be greater than zero.' });
    return;
  }

  //Caching
  const cached = getCachedThumb(filename as string, parsedWidth, parsedHeight);
  if (cached) {
    res.sendFile(cached);
    return;
  }

  //Processing
  try {
    const outputPath = await resizeImage(
      filename as string,
      parsedWidth,
      parsedHeight,
    );
    res.sendFile(outputPath);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error.';
    res.status(404).json({ error: message });
  }
});

export default imageRouter;
