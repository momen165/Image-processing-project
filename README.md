# Image Processing API

A Node.js REST API built with Express and TypeScript that accepts an image name and dimensions via URL parameters, resizes the image using Sharp, caches the result to disk, and serves it back to the client. On subsequent requests for the same image and dimensions, the cached version is served directly without reprocessing.

## Requirements

- Node.js 18 or later
- npm

## Installation

```bash
npm install
```

## Scripts

| Command | Description |
|---|---|
| `npm run build` | Compile TypeScript source to `dist/` |
| `npm start` | Run the compiled production server |
| `npm test` | Compile and run all Jasmine tests |
| `npm run lint` | Run ESLint across all TypeScript files |
| `npm run prettier` | Format source and test files with Prettier |

## Usage

Start the server:

```bash
npm run build
npm start
```

The server runs on port 3000. To request a resized image, use the following endpoint:

```
GET /api/images?filename=<name>&width=<w>&height=<h>
```

- `filename` - name of the image file without extension (e.g. `fjord`)
- `width` - desired width in pixels
- `height` - desired height in pixels

Example:

```
http://localhost:3000/api/images?filename=fjord&width=400&height=300
```

On the first request the image is resized and saved to `assets/thumbs/`. On subsequent requests with the same parameters the cached file is returned immediately.

## Project Structure

```
src/
  index.ts                    - Express application entry point
  routes/
    index.ts                  - Top-level router
    api/
      images.ts               - Image resize endpoint
  utilities/
    imageProcessor.ts         - Sharp resize logic and cache checks
tests/
  indexSpec.ts                - Endpoint tests using SuperTest
  utilities/
    imageProcessorSpec.ts     - Unit tests for imageProcessor
assets/
  full/                       - Source images (jpg)
  thumbs/                     - Auto-generated cached thumbnails
```

## Supported Images

Five stock images are included in `assets/full/`:

- encenadaport
- fjord
- icelandwaterfall
- palmtunnel
- santamonica

To use your own images, add `.jpg` files to `assets/full/` and reference them by filename (without extension) in the URL.

## Error Handling

- Missing query parameters return HTTP 400 with a descriptive message.
- Non-numeric or non-positive dimensions return HTTP 400.
- A filename that does not exist in `assets/full/` returns HTTP 404.

