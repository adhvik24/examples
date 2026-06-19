const imageInput = document.getElementById('imageInput');
const imageInfo = document.getElementById('imageInfo');
const originalPreview = document.getElementById('originalPreview');
const resizedPreview = document.getElementById('resizedPreview');
const targetWidthInput = document.getElementById('targetWidth');
const targetHeightInput = document.getElementById('targetHeight');
const scalePercentInput = document.getElementById('scalePercent');
const resizeBtn = document.getElementById('resizeBtn');
const downloadBtn = document.getElementById('downloadBtn');
const canvas = document.getElementById('canvas');
const resizeModeRadios = document.querySelectorAll('input[name="resizeMode"]');
const dimensionsControls = document.getElementById('dimensionsControls');
const scaleControls = document.getElementById('scaleControls');

const state = {
  image: null,
  imageURL: '',
  originalWidth: 0,
  originalHeight: 0,
};

function formatInfo(width, height) {
  return `Original image: ${width} × ${height}px`;
}

function setResizeMode(mode) {
  const dimensions = mode === 'dimensions';
  dimensionsControls.classList.toggle('hidden', !dimensions);
  scaleControls.classList.toggle('hidden', dimensions);
}

function getSelectedMode() {
  const checked = Array.from(resizeModeRadios).find((radio) => radio.checked);
  return checked ? checked.value : 'dimensions';
}

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = () => resolve({ img, url });
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not read image file.'));
    };

    img.src = url;
  });
}

function setDownload(url) {
  downloadBtn.href = url;
  downloadBtn.classList.remove('disabled');
}

function clearDownload() {
  downloadBtn.removeAttribute('href');
  downloadBtn.classList.add('disabled');
}

function parsePositiveInt(value) {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

function getTargetDimensions() {
  if (!state.image) {
    return null;
  }

  const mode = getSelectedMode();

  if (mode === 'scale') {
    const percent = parsePositiveInt(scalePercentInput.value);
    if (!percent) return null;

    const width = Math.max(1, Math.round((state.originalWidth * percent) / 100));
    const height = Math.max(1, Math.round((state.originalHeight * percent) / 100));

    return { width, height };
  }

  const width = parsePositiveInt(targetWidthInput.value);
  const height = parsePositiveInt(targetHeightInput.value);

  if (!width || !height) {
    return null;
  }

  return { width, height };
}

imageInput.addEventListener('change', async (event) => {
  const [file] = event.target.files || [];
  resizedPreview.removeAttribute('src');
  clearDownload();

  if (!file) {
    resizeBtn.disabled = true;
    imageInfo.textContent = '';
    return;
  }

  try {
    if (state.imageURL) {
      URL.revokeObjectURL(state.imageURL);
    }

    const { img, url } = await loadImage(file);
    state.image = img;
    state.imageURL = url;
    state.originalWidth = img.naturalWidth;
    state.originalHeight = img.naturalHeight;

    originalPreview.src = url;
    imageInfo.textContent = formatInfo(state.originalWidth, state.originalHeight);

    targetWidthInput.value = String(state.originalWidth);
    targetHeightInput.value = String(state.originalHeight);

    resizeBtn.disabled = false;
  } catch (error) {
    state.image = null;
    resizeBtn.disabled = true;
    imageInfo.textContent = error.message;
  }
});

resizeModeRadios.forEach((radio) => {
  radio.addEventListener('change', () => {
    setResizeMode(getSelectedMode());
  });
});

resizeBtn.addEventListener('click', () => {
  if (!state.image) {
    imageInfo.textContent = 'Please upload an image first.';
    return;
  }

  const target = getTargetDimensions();
  if (!target) {
    imageInfo.textContent = 'Please enter valid resize values.';
    return;
  }

  canvas.width = target.width;
  canvas.height = target.height;

  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, target.width, target.height);
  ctx.drawImage(state.image, 0, 0, target.width, target.height);

  const resizedDataUrl = canvas.toDataURL('image/png');
  resizedPreview.src = resizedDataUrl;
  setDownload(resizedDataUrl);

  imageInfo.textContent = `Resized image: ${target.width} × ${target.height}px`;
});

setResizeMode(getSelectedMode());
