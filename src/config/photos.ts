/** Stock photos from Unsplash, resized by its image service. */
function unsplash(id: string, width: number) {
  return `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=80`
}

function responsive(id: string, widths: number[]) {
  return {
    src: unsplash(id, widths[widths.length - 1]!),
    srcSet: widths.map((width) => `${unsplash(id, width)} ${width}w`).join(', '),
  }
}

export const HERO_PHOTO = responsive('photo-1587300003388-59208cc962cb', [800, 1400, 2200])
export const TRUST_PHOTO = responsive('photo-1601758003122-53c40e686a19', [600, 1200])
