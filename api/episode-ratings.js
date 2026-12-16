import { env } from 'node:process'

export async function sendEpisodeRatings(req, res, apiKey) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')

  function send(status, data) {
    res.statusCode = status
    res.end(JSON.stringify(data))
  }

  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET')
    return send(405, { error: 'Дозволено лише запити GET.' })
  }

  const params = new URL(req.url, 'http://localhost').searchParams
  const id = params.get('id') ?? ''
  const season = params.get('season') ?? ''
  if (!/^tt\d{7,12}$/.test(id) || !/^[1-9]\d{0,3}$/.test(season)) {
    return send(400, { error: 'Некоректний номер серіалу або сезону.' })
  }

  if (!apiKey) return send(200, { configured: false, ratings: {} })

  const url = new URL('https://www.omdbapi.com/')
  url.search = new URLSearchParams({ apikey: apiKey, i: id, Season: season })

  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(8_000) })
    if (!response.ok) return send(502, { error: 'OMDb тимчасово недоступний.' })

    const data = await response.json()
    if (data.Response === 'False' && /not found|no result/i.test(data.Error)) {
      return send(200, { configured: true, ratings: {} })
    }
    if (data.Response === 'False' || !Array.isArray(data.Episodes)) {
      return send(502, { error: 'Не вдалося отримати оцінки з OMDb.' })
    }

    const ratings = {}
    for (const episode of data.Episodes) {
      const number = Number(episode.Episode)
      const rating = Number.parseFloat(episode.imdbRating)
      if (
        Number.isInteger(number) &&
        number > 0 &&
        rating >= 1 &&
        rating <= 10
      ) {
        ratings[number] = rating
      }
    }

    res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=3600')
    return send(200, { configured: true, ratings })
  } catch {
    return send(502, { error: 'Не вдалося з’єднатися з OMDb.' })
  }
}

export default function handler(req, res) {
  return sendEpisodeRatings(req, res, env.OMDB_API_KEY)
}
