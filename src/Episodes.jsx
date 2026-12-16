import { useState } from 'react'
import { getSeasonRatings } from './omdb.js'
import { RequestStatus } from './request.jsx'
import { useRequest } from './useRequest.js'

const formatRating = new Intl.NumberFormat('uk-UA')

function EpisodeList({ episodes, ratings = {} }) {
  return (
    <ul className="episode-list">
      {episodes.map((episode) => (
        <li key={episode.id}>
          <span>
            {episode.number}. {episode.name}
          </span>
          {ratings[episode.number] != null && (
            <span className="rating">
              IMDb {formatRating.format(ratings[episode.number])} / 10
            </span>
          )}
        </li>
      ))}
    </ul>
  )
}

function RatedSeason({ imdbId, season, episodes }) {
  const query = new URLSearchParams({ id: imdbId, season }).toString()
  const { result, retry } = useRequest(getSeasonRatings, query)

  return (
    <>
      <RequestStatus result={result} retry={retry} />
      {result.data?.configured === false && (
        <p className="episode-note">
          Для оцінок IMDb потрібне підключення OMDb.
        </p>
      )}
      {result.data?.configured &&
        Object.keys(result.data.ratings).length === 0 && (
          <p className="episode-note">У OMDb немає оцінок для цього сезону.</p>
        )}
      <EpisodeList episodes={episodes} ratings={result.data?.ratings} />
    </>
  )
}

export default function Episodes({ episodes, imdbId }) {
  const bySeason = Map.groupBy(episodes, (episode) => episode.season)
  const seasons = [...bySeason.keys()].sort((first, second) => first - second)
  const [season, setSeason] = useState(seasons[0])

  return (
    <section className="episode-section" aria-labelledby="episode-heading">
      <h2 id="episode-heading">Епізоди</h2>
      {seasons.length === 0 ? (
        <p className="episode-note">
          У TVmaze поки немає епізодів цього серіалу.
        </p>
      ) : (
        <>
          <label className="season-picker">
            Сезон
            <select
              value={season}
              onChange={(event) => setSeason(Number(event.target.value))}
            >
              {seasons.map((number) => (
                <option key={number} value={number}>
                  {number}
                </option>
              ))}
            </select>
          </label>
          {imdbId && season > 0 ? (
            <RatedSeason
              key={season}
              imdbId={imdbId}
              season={season}
              episodes={bySeason.get(season)}
            />
          ) : (
            <EpisodeList episodes={bySeason.get(season)} />
          )}
        </>
      )}
    </section>
  )
}
