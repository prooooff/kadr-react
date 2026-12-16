import { useEffect, useState } from 'react'

const requestTimeout = 12_000

export function useRequest(load, parameter) {
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState({ status: 'loading' })

  useEffect(() => {
    const controller = new AbortController()
    const deadline = AbortSignal.timeout(requestTimeout)
    const signal = AbortSignal.any([controller.signal, deadline])

    async function run() {
      try {
        const data = await load(parameter, signal)
        if (!controller.signal.aborted) setResult({ status: 'success', data })
      } catch (error) {
        if (controller.signal.aborted) return
        if (deadline.aborted) {
          setResult({
            status: 'error',
            message: 'TVmaze не відповів вчасно. Спробуйте ще раз.',
          })
          return
        }
        const message =
          error instanceof TypeError
            ? 'Не вдалося з’єднатися з TVmaze. Перевірте інтернет і спробуйте ще раз.'
            : error.message
        setResult({ status: 'error', message })
      }
    }

    run()
    return () => controller.abort()
  }, [load, parameter, attempt])

  function retry() {
    setResult({ status: 'loading' })
    setAttempt((count) => count + 1)
  }

  return { result, retry }
}
