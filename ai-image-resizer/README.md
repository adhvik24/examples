# AI Image Resizer

A lightweight, dependency-free client-side image resizer built with plain HTML, CSS, and JavaScript.

## Features

- Upload any local image (`jpg`, `png`, `webp`, etc.)
- Resize by:
  - explicit `width/height`, or
  - `scale percentage`
- Keep aspect ratio when resizing by dimensions
- Preview original and resized images
- Download resized output as PNG

## Run locally

You can run this app with any static file server.

### Option 1: Open directly

Open `index.html` in your browser.

### Option 2: Serve locally (recommended)

From this directory:

```bash
cd ai-image-resizer
python3 -m http.server 8080
```

Then open: `http://localhost:8080`

## Notes

- Resizing is performed entirely in the browser via a `<canvas>`.
- No image data is uploaded to a server.
