import { useCallback, useEffect, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ReferenceArea,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { fetchRuns } from './api'
import { type Run, summarizeByDay } from './data'
import './App.css'

// Which monitor to show, and which dates to ask the server for.
const SYNTHETIC_ID = 'demo'
const FROM = '2026-12-01'
const TO = '2026-12-14'

// The chart tells us which day the mouse is over as "activeLabel".
type ChartMouseState = { activeLabel?: string | number } | null

function App() {
  // The runs from the server, and whether we are still waiting or it failed.
  const [runs, setRuns] = useState<Run[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Ask the server for the runs. "ignore" is set if the page goes away
  // before the answer comes back, so we don't update a page that's gone.
  const requestRuns = useCallback((isIgnored: () => boolean) => {
    fetchRuns(SYNTHETIC_ID, FROM, TO)
      .then((result) => {
        if (!isIgnored()) setRuns(result)
      })
      .catch((err: unknown) => {
        if (!isIgnored()) setError(err instanceof Error ? err.message : String(err))
      })
      .finally(() => {
        if (!isIgnored()) setLoading(false)
      })
  }, [])

  // Load the runs once, when the page first opens.
  useEffect(() => {
    let ignore = false
    requestRuns(() => ignore)
    return () => {
      ignore = true
    }
  }, [requestRuns])

  // The "Try again" button after an error.
  function retry() {
    setLoading(true)
    setError(null)
    requestRuns(() => false)
  }

  // The day where the mouse button went down, and the day it is over now.
  const [dragStart, setDragStart] = useState<string | null>(null)
  const [dragEnd, setDragEnd] = useState<string | null>(null)

  // What the user picked: one day (a click) or a range of days (a drag).
  const [selectedDay, setSelectedDay] = useState<string | null>(null)
  const [selectedRange, setSelectedRange] = useState<{ from: string; to: string } | null>(null)

  function handleMouseDown(state: ChartMouseState) {
    if (state?.activeLabel === undefined) return
    setDragStart(String(state.activeLabel))
    setDragEnd(String(state.activeLabel))
  }

  function handleMouseMove(state: ChartMouseState) {
    if (dragStart === null || state?.activeLabel === undefined) return
    setDragEnd(String(state.activeLabel))
  }

  function handleMouseUp() {
    if (dragStart === null || dragEnd === null) return

    if (dragStart === dragEnd) {
      // The mouse did not move to another day, so this was a click.
      setSelectedDay(dragStart)
      setSelectedRange(null)
    } else {
      // The mouse moved across days, so this was a drag.
      // Put the earlier date first, whichever way the user dragged.
      const [from, to] = [dragStart, dragEnd].sort()
      setSelectedRange({ from, to })
      setSelectedDay(null)
    }

    setDragStart(null)
    setDragEnd(null)
  }

  function clearSelection() {
    setSelectedDay(null)
    setSelectedRange(null)
  }

  const days = summarizeByDay(runs)

  // The runs to show in the table when a day is clicked.
  const runsForDay = runs.filter((run) => run.date === selectedDay)

  // The counts to show when a range is dragged. Dates like "2026-12-03"
  // sort correctly as text, so we can compare them with >= and <=.
  const runsInRange = selectedRange
    ? runs.filter((run) => run.date >= selectedRange.from && run.date <= selectedRange.to)
    : []
  const passCount = runsInRange.filter((run) => run.status === 'pass').length
  const failCount = runsInRange.filter((run) => run.status === 'fail').length

  // The shaded box on the chart: while dragging, or after a drag.
  const shadeFrom = dragStart ?? selectedRange?.from
  const shadeTo = dragEnd ?? selectedRange?.to

  return (
    <main className="page">
      <h1>Run history</h1>
      <p className="hint">Click a bar to see that day's runs. Drag across the chart to count a date range.</p>

      {loading && <p className="status">Loading runs…</p>}

      {error && (
        <div className="status error" role="alert">
          <p>Could not load the runs: {error}</p>
          <p className="hint">Is the API server running? Start it with <code>npm run server</code>.</p>
          <button onClick={retry}>Try again</button>
        </div>
      )}

      {!loading && !error && runs.length === 0 && <p className="status">No runs in this date range.</p>}

      {!loading && !error && runs.length > 0 && (
        <div className="chart">
          <ResponsiveContainer width="100%" height={320}>
            <BarChart
              data={days}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="date" tickFormatter={(date: string) => date.slice(5)} />
              <YAxis allowDecimals={false} />
              {/* A light gray highlight behind the bar the mouse is over. */}
              <Tooltip cursor={{ fill: 'rgba(0, 0, 0, 0.05)' }} />
              <Legend />
              <Bar dataKey="pass" name="Passed" stackId="runs" fill="#2e9e5b" />
              <Bar dataKey="fail" name="Failed" stackId="runs" fill="#d64545" />
              {shadeFrom && shadeTo && (
                <ReferenceArea x1={shadeFrom} x2={shadeTo} fill="#4a7bd0" fillOpacity={0.15} />
              )}
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {selectedDay && (
        <section className="panel">
          <div className="panel-header">
            <h2>Runs on {selectedDay}</h2>
            <button onClick={clearSelection}>Clear</button>
          </div>
          <table>
            <thead>
              <tr>
                <th>Run</th>
                <th>Time</th>
                <th>Status</th>
                <th>Duration</th>
              </tr>
            </thead>
            <tbody>
              {runsForDay.map((run) => (
                <tr key={run.id}>
                  <td>{run.id}</td>
                  <td>{run.time}</td>
                  <td className={run.status}>{run.status === 'pass' ? 'Passed' : 'Failed'}</td>
                  <td>{run.durationSeconds}s</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {selectedRange && (
        <section className="panel">
          <div className="panel-header">
            <h2>
              {selectedRange.from} to {selectedRange.to}
            </h2>
            <button onClick={clearSelection}>Clear</button>
          </div>
          <div className="counts">
            <div className="count pass">
              <span className="number">{passCount}</span> passed
            </div>
            <div className="count fail">
              <span className="number">{failCount}</span> failed
            </div>
            <div className="count">
              <span className="number">{runsInRange.length}</span> total
            </div>
          </div>
        </section>
      )}
    </main>
  )
}

export default App
