import type { Run, RunsResponse } from './data'

// Where the API lives. Left empty, calls go to the same address as the page
// ("/api/..."), and the Vite dev server passes them on to the API server
// (see the proxy in vite.config.ts). To call a server somewhere else, put
// VITE_API_URL=https://your-server in a file called .env.local
const API_URL = import.meta.env.VITE_API_URL ?? ''

// Ask the server for one monitor's runs between two dates.
export async function fetchRuns(syntheticId: string, from: string, to: string): Promise<Run[]> {
  const params = new URLSearchParams({ from, to })
  const url = `${API_URL}/api/synthetics/${encodeURIComponent(syntheticId)}/runs?${params}`

  const response = await fetch(url)

  if (!response.ok) {
    // The server sends { error: "..." } when something is wrong. Use it if we can.
    let message = `The server answered ${response.status} ${response.statusText}`
    try {
      const body = await response.json()
      if (body?.error) message = body.error
    } catch {
      // The reply was not JSON, so keep the plain message.
    }
    throw new Error(message)
  }

  const body: RunsResponse = await response.json()
  return body.runs
}
