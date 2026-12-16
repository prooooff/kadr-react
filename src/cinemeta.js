export async function getImdbRating(imdbId, signal) {
  const url =
    'https://v3-cinemeta.strem.io/meta/series/' +
    encodeURIComponent(imdbId) +
    '.json'
  const response = await fetch(url, { signal })
  if (response.status === 404) return null
  if (!response.ok) throw new Error('Рейтинг IMDb тимчасово недоступний.')

  const { meta } = await response.json()
  const value = meta?.imdbRating
  if (value == null || String(value).trim() === '') return null

  const rating = Number(value)
  return Number.isFinite(rating) && rating >= 0 && rating <= 10 ? rating : null
}
