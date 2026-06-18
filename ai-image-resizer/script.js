const imageInput = document.getElementById('imageInput');
const widthInput = document.getElementById('widthInput');
const heightInput = document.getElementById('heightInput');
const scaleInput = document.getElementById('scaleInput');
const resizeBtn = document.getElementById('resizeBtn');
const downloadBtn = document.getElementById('downloadBtn');
const originalPreview = document.getElementById('originalPreview');
const resizedPreview = document.getElementById('resizedPreview');
const canvas = document.getElementById('canvas');
const statusText = document.getElementById('status');
const meta = document.getElementById('meta');

const ctx = canvas.getContext('2d');
let loadedImage = null;
let resizedDataUrl = '';
let originalFileName = 'image';

function setStatus(message, isError = false) {
  statusText.textContent = message;
  statusText.style.color = isError ? '#ff9898' : '#97ffd6';
}

function syncFromScale() {
  if (!loadedImage) return;
  const scale = Number(scaleInput.value);
  if (!Number.isFinite(scale) || scale <= 0) return;
  widthInput.value = Math.max(1, Math.round((loadedImage.width * scale) / 100));
  heightInput.value = Math.max(1, Math.round((loadedImage.height * scale) / 100));
}

function syncScaleFromDimensions() {
  if (!loadedImage) return;
  const width = Number(widthInput.value);
  if (!Number.isFinite(width) || width <= 0) return;
  const computedScale = Math.round((width / loadedImage.width) * 100);
  if (computedScale > 0) {
    scaleInput.value = computedScale;
  }
}

imageInput.addEventListener('change', (event) => {
  const [file] = event.target.files || [];
  if (!file) return;

  originalFileName = file.name.replace(/\.[^/.]+$/, '') || 'image';
  const fileReader = new FileReader();

  fileReader.onload = () => {
    const img = new Image();
    img.onload = () => {
      loadedImage = img;
      originalPreview.src = img.src;
      widthInput.value = img.width;
      heightInput.value = img.height;
      scaleInput.value = 100;
      meta.classList.remove('hidden');
      meta.textContent = `Original: ${img.width} × ${img.height} px`;
      resizeBtn.disabled = false;
      downloadBtn.disabled = true;
      resizedPreview.removeAttribute('src');
      setStatus('Image loaded. Choose size and click Resize.');
    };
    img.onerror = () => setStatus('Could not load image.', true);
    img.src = fileReader.result;
  };

  fileReader.onerror = () => setStatus('Failed to read selected file.', true);
  fileReader.readAsDataURL(file);
});

scaleInput.addEventListener('input', syncFromScale);
widthInput.addEventListener('input', syncScaleFromDimensions);

resizeBtn.addEventListener('click', () => {
  if (!loadedImage) {
    setStatus('Please upload an image first.', true);
    return;
  }

  const targetWidth = Number(widthInput.value);
  const targetHeight = Number(heightInput.value);

  if (!Number.isFinite(targetWidth) || !Number.isFinite(targetHeight) || targetWidth <= 0 || targetHeight <= 0) {
    setStatus('Enter valid width and height values.', true);
    return;
  }

  canvas.width = Math.round(targetWidth);
  canvas.height = Math.round(targetHeight);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(loadedImage, 0, 0, canvas.width, canvas.height);

  resizedDataUrl = canvas.toDataURL('image/png');
  resizedPreview.src = resizedDataUrl;
  downloadBtn.disabled = false;
  setStatus(`Resized to ${canvas.width} × ${canvas.height} px.`);
});

downloadBtn.addEventListener('click', () => {
  if (!resizedDataUrl) {
    setStatus('Resize an image before downloading.', true);
    return;
  }

  const link = document.createElement('a');
  link.href = resizedDataUrl;
  link.download = `${originalFileName}-resized-${canvas.width}x${canvas.height}.png`;
  link.click();
});
