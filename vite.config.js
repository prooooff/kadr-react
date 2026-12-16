import { cwd } from 'node:process'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { sendEpisodeRatings } from './api/episode-ratings.js'

export default defineConfig(({ mode }) => {
  const { OMDB_API_KEY } = loadEnv(mode, cwd(), 'OMDB_API_KEY')

  function configureRatings(server) {
    server.middlewares.use((req, res, next) => {
      if (req.url?.split('?')[0] !== '/api/episode-ratings') return next()
      return sendEpisodeRatings(req, res, OMDB_API_KEY)
    })
  }

  return {
    plugins: [
      react(),
      {
        name: 'local-episode-ratings',
        configureServer: configureRatings,
        configurePreviewServer: configureRatings,
      },
    ],
  }
})
