# AI Image Resizer

A minimal, self-contained client-side image resizer web app.

## Features

- Upload an image from your computer
- Set exact target width/height in pixels
- Or apply a scale percentage
- Resize using HTML canvas in the browser
- Preview original and resized image
- Download the resized image as PNG

## Run locally

No dependencies are required.

### Option 1: Open directly

Open `index.html` in your browser.

### Option 2: Use a simple local server

From this directory:

```bash
python3 -m http.server 8080
```

Then visit:

`http://localhost:8080`

## Notes

- All processing is client-side; no upload to a backend.
- Output is downloaded as a PNG file.
