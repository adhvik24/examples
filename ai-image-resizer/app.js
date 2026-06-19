const imageInput = document.getElementById('imageInput');
const targetWidthInput = document.getElementById('targetWidth');
const targetHeightInput = document.getElementById('targetHeight');
const scalePercentInput = document.getElementById('scalePercent');
const applyScaleBtn = document.getElementById('applyScale');
const resizeBtn = document.getElementById('resizeBtn');
const downloadBtn = document.getElementById('downloadBtn');
const originalPreview = document.getElementById('originalPreview');
const resizedCanvas = document.getElementById('resizedCanvas');
const meta = document.getElementById('meta');

const ctx = resizedCanvas.getContext('2d');
const sourceImage = new Image();
let fileName = 'resized-image.png';
let resizedDataUrl = '';

function setMeta(text) {
  meta.textContent = text;
}

function updateSizeInputs(width, height) {
  targetWidthInput.value = width;
  targetHeightInput.value = height;
}

imageInput.addEventListener('change', (event) => {
  const file = event.target.files?.[0];
  if (!file) return;

  if (!file.type.startsWith('image/')) {
    setMeta('Please upload a valid image file.');
    return;
  }

  fileName = file.name.replace(/\.[^.]+$/, '') + '-resized.png';
  const reader = new FileReader();

  reader.onload = () => {
    sourceImage.onload = () => {
      originalPreview.src = sourceImage.src;
      updateSizeInputs(sourceImage.width, sourceImage.height);
      setMeta(`Loaded: ${sourceImage.width} x ${sourceImage.height}px`);
      resizeBtn.disabled = false;
      downloadBtn.disabled = true;
      resizedDataUrl = '';
      ctx.clearRect(0, 0, resizedCanvas.width, resizedCanvas.height);
    };
    sourceImage.src = reader.result;
  };

  reader.readAsDataURL(file);
});

applyScaleBtn.addEventListener('click', () => {
  if (!sourceImage.src) {
    setMeta('Upload an image before applying scale.');
    return;
  }

  const scale = Number(scalePercentInput.value);
  if (!Number.isFinite(scale) || scale <= 0) {
    setMeta('Scale percent must be greater than 0.');
    return;
  }

  const width = Math.max(1, Math.round((sourceImage.width * scale) / 100));
  const height = Math.max(1, Math.round((sourceImage.height * scale) / 100));
  updateSizeInputs(width, height);
  setMeta(`Scale applied: ${scale}% → ${width} x ${height}px`);
});

resizeBtn.addEventListener('click', () => {
  if (!sourceImage.src) {
    setMeta('Please upload an image first.');
    return;
  }

  const targetWidth = Number(targetWidthInput.value);
  const targetHeight = Number(targetHeightInput.value);

  if (!Number.isInteger(targetWidth) || !Number.isInteger(targetHeight) || targetWidth < 1 || targetHeight < 1) {
    setMeta('Width and height must be positive integers.');
    return;
  }

  resizedCanvas.width = targetWidth;
  resizedCanvas.height = targetHeight;
  ctx.clearRect(0, 0, targetWidth, targetHeight);
  ctx.drawImage(sourceImage, 0, 0, targetWidth, targetHeight);

  resizedDataUrl = resizedCanvas.toDataURL('image/png');
  downloadBtn.disabled = false;
  setMeta(`Resized to ${targetWidth} x ${targetHeight}px`);
});

downloadBtn.addEventListener('click', () => {
  if (!resizedDataUrl) {
    setMeta('Resize the image before downloading.');
    return;
  }

  const link = document.createElement('a');
  link.href = resizedDataUrl;
  link.download = fileName;
  link.click();
});
