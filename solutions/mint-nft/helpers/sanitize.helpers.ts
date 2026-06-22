import * as nsfwjs from 'nsfwjs'
import pica from 'pica'

const picaInstance = pica()

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(url)
      resolve(img)
    }
    img.onerror = (err) => {
      URL.revokeObjectURL(url)
      reject(err)
    }
    img.src = url
  })
}

export const resizeImage = async (
  file: File,
  maxWidth: number,
  maxHeight: number
): Promise<HTMLCanvasElement> => {
  const img = await loadImage(file)
  const { width, height } = img

  let targetWidth = width
  let targetHeight = height

  if (width > maxWidth || height > maxHeight) {
    if (width > height) {
      targetWidth = maxWidth
      targetHeight = Math.round(height * (maxWidth / width))
    } else {
      targetHeight = maxHeight
      targetWidth = Math.round(width * (maxHeight / height))
    }
  }

  const srcCanvas = document.createElement('canvas')
  srcCanvas.width = width
  srcCanvas.height = height
  const srcCtx = srcCanvas.getContext('2d', { willReadFrequently: true })!
  srcCtx.drawImage(img, 0, 0, width, height)

  const destCanvas = document.createElement('canvas')
  destCanvas.width = targetWidth
  destCanvas.height = targetHeight

  // Use pica for high-quality downscaling (important for ML model accuracy)
  await picaInstance.resize(srcCanvas, destCanvas)
  return destCanvas
}

/**
 * since the model is not perfect we need some fall backs. If the predictions don't go true it's better to refuse the image
 * @param file the on drop file from the input we want to validate
 * @returns an object containing predictions about the unsafe categories
 */
export const isImageSafe = async (file: File) => {
  const unsafeFallback = { isPornSafe: false, isHentaiSafe: false }

  try {
    const img = await resizeImage(file, 300, 300)
    const model = await nsfwjs.load()
    const predictions = await model?.classify(img)

    const pornPred = predictions.find((pred) => pred.className === 'Porn')
    const hentaiPred = predictions.find((pred) => pred.className === 'Hentai')

    if (!pornPred || !hentaiPred) {
      return unsafeFallback
    }

    return {
      isPornSafe: pornPred.probability < 0.3,
      isHentaiSafe: hentaiPred.probability < 0.3,
    }
  } catch (e) {
    console.error(e)
    return unsafeFallback
  }
}
