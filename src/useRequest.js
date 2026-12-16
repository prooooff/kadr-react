import { useEffect, useState } from 'react'

export function useRequest(load, parameter) {
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState({ status: 'loading' })

  useEffect(() => {
    const controller = new AbortController()

    async function run() {
      try {
        const data = await load(parameter, controller.signal)
        if (!controller.signal.aborted) setResult({ status: 'success', data })
      } catch (error) {
        if (controller.signal.aborted) return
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
