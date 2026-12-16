const apiUrl = (
  import.meta.env.VITE_TVMAZE_API_URL || 'https://api.tvmaze.com'
).replace(/\/+$/, '')

async function getJson(path, signal, allowMissing = false) {
  const response = await fetch(apiUrl + path, { signal })

  if (allowMissing && response.status === 404) return null
  if (response.status === 429) {
    throw new Error(
      'Забагато запитів. Зачекайте кілька секунд і спробуйте ще раз.',
    )
  }
  if (!response.ok)
    throw new Error('TVmaze не відповів на запит. Спробуйте ще раз.')

  return response.json()
}

export async function findShows(query, signal) {
  if (query) {
    const results = await getJson(
      '/search/shows?q=' + encodeURIComponent(query),
      signal,
    )
    return results.map(({ show }) => show)
  }

  const shows = await getJson('/shows?page=0', signal)
  return shows.sort(
    (first, second) =>
      (second.rating.average ?? 0) - (first.rating.average ?? 0),
  )
}

export function getShow(id, signal) {
  return getJson(
    '/shows/' + encodeURIComponent(id) + '?embed=episodes',
    signal,
    true,
  )
}
