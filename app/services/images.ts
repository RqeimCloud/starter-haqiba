import sharp from 'sharp'

// sharp decodes off the JavaScript thread; one thread per image and no operation cache keep its
// memory low on a small machine.
sharp.concurrency(1)
sharp.cache(false)

/** What is made small; GIF (may be animated) and anything else is stored as it was sent. */
const PHOTOS = new Set(['jpg', 'jpeg', 'png', 'webp'])

/** Wider than any screen the app is drawn on, so nothing visible is lost. */
const MAX_SIDE = 2560

/**
 * An uploaded photo as the app keeps it: upright, at most 2560 px on its longer side, WebP at
 * quality 80, without metadata (a phone photo's location included). Null for any other file.
 * Use it for every image upload: the visitor's original is never stored.
 */
export async function optimizeImage(path: string, extname: string | undefined) {
  if (!PHOTOS.has(extname?.toLowerCase() ?? '')) return null
  const data = await sharp(path, { limitInputPixels: 50_000_000 })
    .rotate()
    .resize({ width: MAX_SIDE, height: MAX_SIDE, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 80 })
    .toBuffer()
  return { data, extname: 'webp', mime: 'image/webp' }
}
