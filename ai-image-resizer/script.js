const imageInput = document.getElementById('imageInput');
const modeSelect = document.getElementById('mode');
const dimensionFields = document.getElementById('dimensionFields');
const scaleField = document.getElementById('scaleField');
const targetWidthInput = document.getElementById('targetWidth');
const targetHeightInput = document.getElementById('targetHeight');
const scalePercentInput = document.getElementById('scalePercent');
const lockAspectRatioInput = document.getElementById('lockAspectRatio');
const resizeBtn = document.getElementById('resizeBtn');
const downloadBtn = document.getElementById('downloadBtn');
const statusEl = document.getElementById('status');
const originalPreview = document.getElementById('originalPreview');
const resizedPreview = document.getElementById('resizedPreview');
const originalMeta = document.getElementById('originalMeta');
const resizedMeta = document.getElementById('resizedMeta');

let originalImage = null;
let resizedDataUrl = null;
let originalWidth = 0;
let originalHeight = 0;

function setStatus(message) {
  statusEl.textContent = message;
}

function formatMeta(width, height) {
  return `${width} × ${height} px`;
}

function updateModeUI() {
  const mode = modeSelect.value;
  const dimensionsMode = mode === 'dimensions';
  dimensionFields.hidden = !dimensionsMode;
  scaleField.hidden = dimensionsMode;
}

function clampPositiveInt(value, fallback) {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function loadImageFromFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Failed to decode the selected image.'));
      img.src = reader.result;
    };
    reader.onerror = () => reject(new Error('Failed to read the selected file.'));
    reader.readAsDataURL(file);
  });
}

function computeTargetSize() {
  const mode = modeSelect.value;

  if (mode === 'scale') {
    const scale = clampPositiveInt(scalePercentInput.value, 100) / 100;
    return {
      width: Math.max(1, Math.round(originalWidth * scale)),
      height: Math.max(1, Math.round(originalHeight * scale)),
    };
  }

  const keepAspectRatio = lockAspectRatioInput.checked;
  let width = clampPositiveInt(targetWidthInput.value, originalWidth);
  let height = clampPositiveInt(targetHeightInput.value, originalHeight);

  if (keepAspectRatio) {
    const widthProvided = targetWidthInput.value.trim() !== '';
    const heightProvided = targetHeightInput.value.trim() !== '';

    if (widthProvided && !heightProvided) {
      height = Math.max(1, Math.round((width / originalWidth) * originalHeight));
      targetHeightInput.value = String(height);
    } else if (!widthProvided && heightProvided) {
      width = Math.max(1, Math.round((height / originalHeight) * originalWidth));
      targetWidthInput.value = String(width);
    } else if (widthProvided && heightProvided) {
      const widthScale = width / originalWidth;
      height = Math.max(1, Math.round(originalHeight * widthScale));
      targetHeightInput.value = String(height);
    }
  }

  return { width, height };
}

function resizeCurrentImage() {
  if (!originalImage) {
    setStatus('Upload an image first.');
    return;
  }

  const { width, height } = computeTargetSize();
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');

  canvas.width = width;
  canvas.height = height;
  context.drawImage(originalImage, 0, 0, width, height);

  resizedDataUrl = canvas.toDataURL('image/png');
  resizedPreview.src = resizedDataUrl;
  resizedPreview.style.display = 'block';
  resizedMeta.textContent = formatMeta(width, height);
  downloadBtn.disabled = false;

  setStatus(`Resized image created at ${width} × ${height}px.`);
}

imageInput.addEventListener('change', async (event) => {
  const file = event.target.files?.[0];
  if (!file) {
    return;
  }

  try {
    originalImage = await loadImageFromFile(file);
    originalWidth = originalImage.naturalWidth;
    originalHeight = originalImage.naturalHeight;

    originalPreview.src = originalImage.src;
    originalPreview.style.display = 'block';
    originalMeta.textContent = formatMeta(originalWidth, originalHeight);

    targetWidthInput.value = String(originalWidth);
    targetHeightInput.value = String(originalHeight);

    resizedDataUrl = null;
    resizedPreview.style.display = 'none';
    resizedPreview.removeAttribute('src');
    resizedMeta.textContent = 'No resized image yet.';

    resizeBtn.disabled = false;
    downloadBtn.disabled = true;

    setStatus('Image loaded. Adjust settings and click “Resize Image”.');
  } catch (error) {
    setStatus(error.message);
  }
});

modeSelect.addEventListener('change', updateModeUI);
resizeBtn.addEventListener('click', resizeCurrentImage);

downloadBtn.addEventListener('click', () => {
  if (!resizedDataUrl) {
    setStatus('Resize an image before downloading.');
    return;
  }

  const link = document.createElement('a');
  link.href = resizedDataUrl;
  link.download = 'resized-image.png';
  link.click();
});

[targetWidthInput, targetHeightInput].forEach((input) => {
  input.addEventListener('input', () => {
    if (!originalImage || modeSelect.value !== 'dimensions' || !lockAspectRatioInput.checked) {
      return;
    }

    if (input === targetWidthInput && targetWidthInput.value.trim() !== '') {
      const width = clampPositiveInt(targetWidthInput.value, originalWidth);
      targetHeightInput.value = String(Math.max(1, Math.round((width / originalWidth) * originalHeight)));
    }

    if (input === targetHeightInput && targetHeightInput.value.trim() !== '') {
      const height = clampPositiveInt(targetHeightInput.value, originalHeight);
      targetWidthInput.value = String(Math.max(1, Math.round((height / originalHeight) * originalWidth)));
    }
  });
});

updateModeUI();
