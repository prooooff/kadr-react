import { Link, useLocation, useParams } from 'react-router'
import { getImdbRating } from './cinemeta.js'
import Episodes from './Episodes.jsx'
import { getShow } from './tvmaze.js'
import { Poster, RequestStatus } from './request.jsx'
import { useRequest } from './useRequest.js'

const statuses = {
  Running: 'Триває',
  Ended: 'Завершено',
  'To Be Determined': 'Очікує рішення',
  'In Development': 'У розробці',
}

function summaryText(html) {
  if (!html) return 'Опис поки недоступний.'
  // TVmaze replies with HTML. Render only its text, through React escaping.
  const template = document.createElement('template')
  template.innerHTML = html
  return template.content.textContent.trim() || 'Опис поки недоступний.'
}

function ImdbRating({ imdbId }) {
  const { result } = useRequest(getImdbRating, imdbId)
  let text = 'Рейтинг недоступний'

  if (result.status === 'loading') {
    text = 'Завантажуємо рейтинг…'
  } else if (result.data != null) {
    text = new Intl.NumberFormat('uk-UA').format(result.data) + ' / 10'
  }

  return (
    <div>
      <dt>
        <a href={'https://www.imdb.com/title/' + imdbId + '/'}>Рейтинг IMDb</a>
      </dt>
      <dd role="status">{text}</dd>
    </div>
  )
}

function ShowDetails({ show }) {
  const channel = show.network?.name || show.webChannel?.name
  const externalId = show.externals?.imdb ?? ''
  const imdbId = /^tt\d{7,12}$/.test(externalId) ? externalId : null
  const episodeCount = show._embedded?.episodes?.length

  return (
    <article className="details">
      <Poster show={show} />
      <div>
        <p className="genres">{show.genres.join(' · ')}</p>
        <h1>{show.name}</h1>
        <dl className="facts">
          <div>
            <dt>Рейтинг TVmaze</dt>
            <dd>
              {show.rating.average != null
                ? show.rating.average + ' / 10'
                : 'Без оцінки'}
            </dd>
          </div>
          {imdbId && <ImdbRating imdbId={imdbId} />}
          <div>
            <dt>Епізоди без спецвипусків</dt>
            <dd>{episodeCount ?? 'Немає даних'}</dd>
          </div>
          <div>
            <dt>Рік прем’єри</dt>
            <dd>{show.premiered?.slice(0, 4) || 'Невідомо'}</dd>
          </div>
          <div>
            <dt>Статус</dt>
            <dd>{statuses[show.status] || show.status}</dd>
          </div>
          {channel && (
            <div>
              <dt>Канал або платформа</dt>
              <dd>{channel}</dd>
            </div>
          )}
        </dl>
        <h2>Про серіал</h2>
        <p className="description" lang={show.summary ? 'en' : undefined}>
          {summaryText(show.summary)}
        </p>
        <a href={show.url}>Сторінка на TVmaze ↗</a>
        <Episodes episodes={show._embedded?.episodes ?? []} imdbId={imdbId} />
      </div>
    </article>
  )
}

function ShowRequest({ id, catalogUrl }) {
  const { result, retry } = useRequest(getShow, id)

  return (
    <>
      <Link className="back-link" to={catalogUrl}>
        ← До каталогу
      </Link>
      <RequestStatus result={result} retry={retry} />
      {result.data === null && (
        <section className="notice">
          <h1>Серіал не знайдено</h1>
          <p>TVmaze не має запису з цим номером.</p>
        </section>
      )}
      {result.data && <ShowDetails show={result.data} />}
    </>
  )
}

export default function ShowPage() {
  const { id } = useParams()
  const { state } = useLocation()
  const catalogUrl = state?.catalogUrl || '/'

  if (!/^[1-9]\d*$/.test(id ?? '')) {
    return (
      <section className="notice">
        <h1>Серіал не знайдено</h1>
        <Link to="/">До каталогу</Link>
      </section>
    )
  }

  return <ShowRequest key={id} id={id} catalogUrl={catalogUrl} />
}
