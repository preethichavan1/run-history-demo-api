// A small practice API server for the run history demo.
// Start it with:  npm run server
// Then open:      http://localhost:3001/api/synthetics/demo/runs?from=2026-12-01&to=2026-12-14

import cors from 'cors'
import express from 'express'
import { runsBySyntheticId } from './fakeData.ts'

const PORT = 3001

const app = express()

// CORS lets a web page on another address (here the Vite app on port 5173)
// call this server from the browser. Without it, the browser blocks the reply.
app.use(cors({ origin: ['http://localhost:5173', 'http://127.0.0.1:5173'] }))

// A quick way to check that the server is up.
app.get('/api/health', (_req, res) => {
  res.json({ ok: true })
})

// Dates look like "2026-12-03".
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

// GET /api/synthetics/:id/runs?from=YYYY-MM-DD&to=YYYY-MM-DD
// Returns the runs of one synthetic monitor between two dates, both included.
app.get('/api/synthetics/:id/runs', (req, res) => {
  const { id } = req.params
  const from = typeof req.query.from === 'string' ? req.query.from : undefined
  const to = typeof req.query.to === 'string' ? req.query.to : undefined

  const allRuns = runsBySyntheticId[id]
  if (!allRuns) {
    res.status(404).json({ error: `No synthetic monitor with id "${id}"` })
    return
  }

  if ((from && !DATE_PATTERN.test(from)) || (to && !DATE_PATTERN.test(to))) {
    res.status(400).json({ error: 'from and to must look like 2026-12-03' })
    return
  }

  if (from && to && from > to) {
    res.status(400).json({ error: 'from must be on or before to' })
    return
  }

  // Dates like "2026-12-03" sort correctly as text, so >= and <= work.
  // If from or to is left out, that side has no limit.
  const runs = allRuns.filter(
    (run) => (!from || run.date >= from) && (!to || run.date <= to),
  )

  res.json({ syntheticId: id, from: from ?? null, to: to ?? null, runs })
})

app.listen(PORT, () => {
  console.log(`API server running at http://localhost:${PORT}`)
  console.log(`Try: http://localhost:${PORT}/api/synthetics/demo/runs?from=2026-12-01&to=2026-12-14`)
})
