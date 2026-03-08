import express from 'express'
import { createExpressMiddleware } from '@trpc/server/adapters/express'
import { appRouter } from './router'
import { createContext } from './trpc'

const app = express()

// CORS for local development
app.use((_req, res, next) => {
  res.header('Access-Control-Allow-Origin', 'http://localhost:5173')
  res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
  res.header('Access-Control-Allow-Headers', 'Content-Type, x-trpc-source')
  if (_req.method === 'OPTIONS') {
    res.sendStatus(200)
    return
  }
  next()
})

// Health check
app.get('/health', (_req, res) => res.json({ ok: true }))

// tRPC handler
app.use(
  '/trpc',
  createExpressMiddleware({
    router: appRouter,
    createContext,
    onError({ error }) {
      if (error.code !== 'NOT_IMPLEMENTED') {
        console.error('tRPC error:', error)
      }
    },
  }),
)

const PORT = 3001
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`)
  console.log(`Health: http://localhost:${PORT}/health`)
})
