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
  if (!filename || !width || !height) {
    res.status(400).json({
      error:
        'Missing required query parameters. Usage: /api/images?filename=<name>&width=<w>&height=<h>',
    });
    return;
  }

  const parsedWidth = parseInt(width as string, 10);
  const parsedHeight = parseInt(height as string, 10);

  if (isNaN(parsedWidth) || isNaN(parsedHeight)) {
    res.status(400).json({ error: 'Width and height must be valid integers.' });
    return;
  }

  if (parsedWidth <= 0 || parsedHeight <= 0) {
    res
      .status(400)
      .json({ error: 'Width and height must be positive integers.' });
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
