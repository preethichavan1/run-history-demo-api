// The shapes of the data, and a helper for the chart.
// The runs themselves now come from the API server (see server/index.ts).

export type RunStatus = 'pass' | 'fail'

export type Run = {
  id: string
  date: string // the day of the run, like "2026-12-01"
  time: string // the time of the run, like "09:30"
  status: RunStatus
  durationSeconds: number
}

// What the server sends back from GET /api/synthetics/:id/runs
export type RunsResponse = {
  syntheticId: string
  from: string | null
  to: string | null
  runs: Run[]
}

export type DaySummary = {
  date: string
  pass: number
  fail: number
}

// Count the passes and fails for each day. The chart draws one bar per day.
export function summarizeByDay(allRuns: Run[]): DaySummary[] {
  const byDate: Record<string, DaySummary> = {}

  for (const run of allRuns) {
    if (!byDate[run.date]) {
      byDate[run.date] = { date: run.date, pass: 0, fail: 0 }
    }
    byDate[run.date][run.status] += 1
  }

  return Object.values(byDate).sort((a, b) => a.date.localeCompare(b.date))
}
