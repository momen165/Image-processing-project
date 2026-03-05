import supertest from 'supertest';
import app from '../src/index';

const request = supertest(app);

describe('GET /api/images', () => {
  it('should return 200 with valid parameters', async () => {
    const response = await request.get(
      '/api/images?filename=fjord&width=200&height=200',
    );
    expect(response.status).toBe(200);
  });

  it('should return 400 when filename is missing', async () => {
    const response = await request.get('/api/images?width=200&height=200');
    expect(response.status).toBe(400);
  });

  it('should return 400 when width is missing', async () => {
    const response = await request.get('/api/images?filename=fjord&height=200');
    expect(response.status).toBe(400);
  });

  it('should return 400 when height is missing', async () => {
    const response = await request.get('/api/images?filename=fjord&width=200');
    expect(response.status).toBe(400);
  });

  it('should return 400 when width is not a number', async () => {
    const response = await request.get(
      '/api/images?filename=fjord&width=abc&height=200',
    );
    expect(response.status).toBe(400);
  });

  it('should return 400 when width is zero or negative', async () => {
    const response = await request.get(
      '/api/images?filename=fjord&width=0&height=200',
    );
    expect(response.status).toBe(400);
  });

  it('should return 404 when the image file does not exist', async () => {
    const response = await request.get(
      '/api/images?filename=nonexistent&width=200&height=200',
    );
    expect(response.status).toBe(404);
  });

  it('should serve from cache on second request', async () => {
    // First request: generates the thumbnail
    const first = await request.get(
      '/api/images?filename=palmtunnel&width=100&height=100',
    );
    expect(first.status).toBe(200);

    // Second request: should serve cached version (still 200)
    const second = await request.get(
      '/api/images?filename=palmtunnel&width=100&height=100',
    );
    expect(second.status).toBe(200);
  });
});
