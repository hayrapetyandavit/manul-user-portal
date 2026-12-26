const MAX_SIDE = 1600
const QUALITY = 0.85

/** Scales down to fit, and never up. */
export function fitWithin(width: number, height: number, max = MAX_SIDE) {
  const scale = Math.min(1, max / Math.max(width, height))
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) }
}

/**
 * Phone photos are several megabytes and carry where they were taken. Drawing one again makes it
 * small and leaves that behind.
 */
export async function shrinkPhoto(file: Blob): Promise<Blob> {
  let bitmap: ImageBitmap
  try {
    bitmap = await createImageBitmap(file)
  } catch {
    throw new Error('This file can’t be opened as a photo. Try a JPEG or PNG.')
  }

  const { width, height } = fitWithin(bitmap.width, bitmap.height)
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  if (context) {
    // JPEG has no transparency, which would turn black.
    context.fillStyle = '#fff'
    context.fillRect(0, 0, width, height)
    context.drawImage(bitmap, 0, 0, width, height)
  }
  bitmap.close()

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', QUALITY))
  if (!blob) throw new Error('This photo couldn’t be prepared. Try another one.')
  return blob
}

export async function photoForm(file: Blob) {
  const form = new FormData()
  form.append('photo', await shrinkPhoto(file), 'photo.jpg')
  return form
}
