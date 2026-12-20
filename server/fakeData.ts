// Fake runs for the practice server. A real backend would read these
// from a database instead of making them up.

import type { Run } from '../src/data.ts'

// A tiny random number generator with a fixed seed, so the fake data
// is the same every time the server starts.
function makeRandom(seed: number) {
  return function random() {
    seed = (seed * 9301 + 49297) % 233280
    return seed / 233280
  }
}

// Make 14 days of runs, from 2026-12-01 to 2026-12-14.
function makeRuns(): Run[] {
  const random = makeRandom(42)
  const runs: Run[] = []

  for (let day = 1; day <= 14; day++) {
    const date = `2026-12-${String(day).padStart(2, '0')}`
    const runsToday = 4 + Math.floor(random() * 6) // 4 to 9 runs a day

    for (let i = 0; i < runsToday; i++) {
      const hour = String(6 + i * 2).padStart(2, '0')
      runs.push({
        id: `${date}-${i + 1}`,
        date,
        time: `${hour}:00`,
        status: random() < 0.8 ? 'pass' : 'fail', // about 80% pass
        durationSeconds: 20 + Math.floor(random() * 100),
      })
    }
  }

  return runs
}

// The synthetic monitors this server knows about, by id.
// Each one has its own list of runs.
export const runsBySyntheticId: Record<string, Run[]> = {
  demo: makeRuns(),
}
