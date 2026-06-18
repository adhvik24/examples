# AI Image Resizer

A minimal client-side image resizer built with plain HTML, CSS, and JavaScript.

## Features

- Upload any local image (`png`, `jpg`, `webp`, etc.)
- Set target `width` and `height` in pixels
- Or adjust `scale (%)` to auto-calculate dimensions
- Resize entirely in-browser via `<canvas>`
- Preview original and resized images
- Download the resized output as PNG

## Run locally

No dependencies are required.

### Option 1: Open directly

Open `index.html` in your browser.

### Option 2: Serve with a local static server

If you prefer a local server, from this directory run one of:

```bash
python3 -m http.server 8080
# or
npx serve .
```

Then visit `http://localhost:8080`.
