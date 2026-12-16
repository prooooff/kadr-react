export async function getSeasonRatings(query, signal) {
  const response = await fetch('/api/episode-ratings?' + query, { signal })
  const data = await response.json()

  if (!response.ok) throw new Error(data.error || 'Оцінки епізодів недоступні.')

  return data
}
