import { useState } from 'react'

export function RequestStatus({ result, retry }) {
  if (result.status === 'loading')
    return (
      <p className="notice" role="status">
        Завантажуємо дані…
      </p>
    )
  if (result.status === 'error') {
    return (
      <div className="notice">
        <p role="alert">{result.message}</p>
        <button type="button" onClick={retry}>
          Спробувати ще раз
        </button>
      </div>
    )
  }
  return null
}

export function Poster({ show }) {
  const [failed, setFailed] = useState(false)
  if (!show.image || failed)
    return (
      <div className="poster placeholder" aria-hidden="true">
        Кадр
      </div>
    )
  return (
    <img
      className="poster"
      src={show.image.medium}
      alt=""
      width="210"
      height="295"
      loading="lazy"
      onError={() => setFailed(true)}
    />
  )
}
