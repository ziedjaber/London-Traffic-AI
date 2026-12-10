import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

function savedModelArtifactsPlugin(): Plugin {
  const candidates = [
    path.resolve(__dirname, '../saved_model_gru'),
    path.resolve(__dirname, './saved_model_gru'),
    path.resolve(__dirname, './public/saved_model_gru'),
  ]

  const findFile = (filename: string): string | null => {
    for (const dir of candidates) {
      const filePath = path.join(dir, filename)
      if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
        return filePath
      }
    }
    return null
  }

  return {
    name: 'saved-model-artifacts-middleware',
    configureServer(server) {
      server.middlewares.use('/api/saved_model_gru', (req, res, next) => {
        const cleanName = path.basename((req.url || '').split('?')[0])
        if (!cleanName || cleanName === 'saved_model_gru') {
          next()
          return
        }

        // Status endpoint always returns 200 OK so there are zero red 404s in DevTools
        if (cleanName === 'status') {
          res.setHeader('Content-Type', 'application/json; charset=utf-8')
          res.end(
            JSON.stringify({
              hasConfig: Boolean(findFile('config.json')),
              hasPredictions: Boolean(findFile('predictions_bloc6_gru.csv')),
            }),
          )
          return
        }

        const filePath = findFile(cleanName)
        if (filePath) {
          const ext = path.extname(cleanName).toLowerCase()
          res.setHeader(
            'Content-Type',
            ext === '.json'
              ? 'application/json; charset=utf-8'
              : ext === '.csv'
                ? 'text/csv; charset=utf-8'
                : 'application/octet-stream',
          )
          fs.createReadStream(filePath).pipe(res)
          return
        }

        res.statusCode = 404
        res.setHeader('Content-Type', 'application/json; charset=utf-8')
        res.end(JSON.stringify({ error: 'Artifact not found locally' }))
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), savedModelArtifactsPlugin()],
})
