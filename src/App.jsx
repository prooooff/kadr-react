import { useEffect } from 'react'
import { Link, Route, Routes, useLocation } from 'react-router'
import Catalog from './Catalog.jsx'
import ShowPage from './ShowPage.jsx'

function NotFound() {
  return (
    <section className="notice">
      <h1>Такої сторінки немає</h1>
      <Link to="/">До каталогу</Link>
    </section>
  )
}

export default function App() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <>
      <a className="skip-link" href="#main-content">
        До основного вмісту
      </a>
      <header className="site-header">
        <nav className="shell header-inner" aria-label="Основна навігація">
          <Link className="wordmark" to="/">
            <span aria-hidden="true">▸</span> Кадр
          </Link>
          <Link to="/">Каталог</Link>
        </nav>
      </header>
      <main id="main-content" className="shell" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Catalog />} />
          <Route path="/shows/:id" element={<ShowPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <footer className="shell site-footer">
        Дані й постери <a href="https://www.tvmaze.com/api">TVmaze</a>
        <span aria-hidden="true"> · </span>
        <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA</a>
      </footer>
    </>
  )
}
