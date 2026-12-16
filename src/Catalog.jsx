import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { findShows } from './tvmaze.js'
import { Poster, RequestStatus } from './request.jsx'
import { useRequest } from './useRequest.js'

const pageSize = 12

function SearchForm({ query, onSearch }) {
  const [text, setText] = useState(query)

  return (
    <form
      className="search"
      role="search"
      onSubmit={(event) => {
        event.preventDefault()
        onSearch(text.trim())
      }}
    >
      <label htmlFor="show-search">Назва серіалу</label>
      <div className="search-controls">
        <input
          id="show-search"
          type="search"
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Наприклад, Breaking Bad"
        />
        <button type="submit">Знайти</button>
      </div>
    </form>
  )
}

function ShowCard({ show, catalogUrl }) {
  return (
    <li>
      <Link className="card" to={'/shows/' + show.id} state={{ catalogUrl }}>
        <Poster show={show} />
        <div className="card-copy">
          <h3>{show.name}</h3>
          <p>
            {[show.premiered?.slice(0, 4), show.genres[0]]
              .filter(Boolean)
              .join(' · ')}
          </p>
          {show.rating.average != null && (
            <span
              className="rating"
              aria-label={'Рейтинг ' + show.rating.average + ' із 10'}
            >
              ★ {show.rating.average}
            </span>
          )}
        </div>
      </Link>
    </li>
  )
}

function Results({ query, catalogUrl }) {
  const [limit, setLimit] = useState(pageSize)
  const { result, retry } = useRequest(findShows, query)
  const shows = result.data

  return (
    <section className="results" aria-labelledby="results-title">
      <div className="section-heading">
        <h2 id="results-title">
          {query ? 'Результати пошуку' : 'Добірка за рейтингом'}
        </h2>
        {query && <Link to="/">Очистити пошук</Link>}
      </div>
      <RequestStatus result={result} retry={retry} />
      {shows?.length === 0 && (
        <p className="notice" role="status">
          За запитом «{query}» нічого не знайдено. Спробуйте іншу назву.
        </p>
      )}
      {shows?.length > 0 && (
        <>
          <ul className="card-grid">
            {shows.slice(0, limit).map((show) => (
              <ShowCard key={show.id} show={show} catalogUrl={catalogUrl} />
            ))}
          </ul>
          {shows.length > limit && (
            <button
              className="more"
              type="button"
              onClick={() => setLimit(limit + pageSize)}
            >
              Показати ще
            </button>
          )}
        </>
      )}
    </section>
  )
}

export default function Catalog() {
  const [params, setParams] = useSearchParams()
  const query = (params.get('q') ?? '').trim()
  const catalogUrl = query ? '/?' + new URLSearchParams({ q: query }) : '/'

  return (
    <>
      <section className="hero">
        <h1>Каталог серіалів</h1>
        <p>
          Знайдіть серіал за назвою, перегляньте рейтинг і дізнайтеся, про що
          він.
        </p>
        <SearchForm
          key={query}
          query={query}
          onSearch={(value) => setParams(value ? { q: value } : {})}
        />
      </section>
      <Results key={query} query={query} catalogUrl={catalogUrl} />
    </>
  )
}
