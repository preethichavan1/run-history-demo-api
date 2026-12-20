# Run history demo

A small practice project for the "Make history more actionable" ticket. It shows a bar chart of test runs per day and adds the two features from the ticket:

1. **Click a bar** to see a table of that day's runs.
2. **Drag across the chart** to pick a date range and see the passed, failed and total counts.

The runs now come from a small **API server** in the `server` folder, the same way the real History tab gets its runs from a backend. The page asks the server for runs with a web address like this:

```
GET /api/synthetics/demo/runs?from=2026-12-01&to=2026-12-14
```

> **This is a practice server, not Atlas's real backend.** It makes up the same fake runs every time. It is here so you can learn how a page and an API talk to each other. The section "How this maps to a real Atlas backend" near the end explains what changes for the real thing.

It uses:

- **React**, a library for building web pages out of components
- **TypeScript**, which is JavaScript with types that catch mistakes early
- **Vite**, a tool that runs the project on your computer and reloads the page when you save a file
- **Recharts**, a React library for charts
- **Express**, a small library for building API servers in Node.js

You don't need to know any of these yet. The steps below go from an empty computer to a working demo.

---

## Part 1: Install the tools (once per computer)

### Step 1. Install Node.js

Node.js runs JavaScript on your computer. It comes with **npm**, which downloads libraries like React and Recharts.

1. Go to https://nodejs.org
2. Download the version marked **LTS** (long-term support) and run the installer. Keep the default options.
3. Open a terminal:
   - **Windows:** press the Start key, type `PowerShell`, and open it.
   - **Mac:** press Cmd + Space, type `Terminal`, and open it.
4. Type these two commands and press Enter after each:

   ```
   node -v
   npm -v
   ```

   Each one should print a version number, like `v24.11.0` and `11.6.0`. The first number after `v` must be **22.12 or higher**; if it is lower, install the newer LTS. If you see "command not found", close the terminal, open a new one and try again. If it still fails, restart your computer.

### Step 2. Install Git (optional, but useful)

Git saves versions of your code so you can undo mistakes. You don't need it to run this demo, but you will need it for real work.

1. Go to https://git-scm.com/downloads and install it with the default options.
2. In a new terminal, check it:

   ```
   git --version
   ```

### Step 3. Install a code editor

Install **Visual Studio Code** from https://code.visualstudio.com. It is free and works well with TypeScript.

---

## Part 2: Run the demo

### Step 4. Put the project on your computer

Unzip `run-history-demo.zip` somewhere easy to find, like your Documents folder. You should get a folder called `run-history-demo` with `package.json` and a `src` folder inside.

### Step 5. Open the folder in a terminal

In the terminal, move into the folder with `cd` ("change directory"). For example:

- **Windows:** `cd $HOME\Documents\run-history-demo`
- **Mac:** `cd ~/Documents/run-history-demo`

Tip: in VS Code you can choose **File > Open Folder**, pick `run-history-demo`, and then open **Terminal > New Terminal**. That terminal already starts in the right folder.

### Step 6. Install the project's libraries

```
npm install
```

This reads `package.json` and downloads React, Recharts, Express and the rest into a new `node_modules` folder. It takes a minute the first time. Warnings are normal. Only stop if you see the word `ERR!`.

### Step 7. Start the API server and the app

The project has **two programs** that run at the same time:

| Program | Address | What it does |
| --- | --- | --- |
| The **API server** (`server/index.ts`) | http://localhost:3001 | Answers `/api/...` requests with runs as JSON |
| The **web app** (Vite) | http://localhost:5173 | Shows the page in your browser |

The easy way starts both with one command:

```
npm start
```

You should see lines starting with `[api]` and `[web]`, including:

```
[api] API server running at http://localhost:3001
[web]   ➜  Local:   http://localhost:5173/
```

Open http://localhost:5173 in your browser. Leave the terminal open: closing it stops both programs. To stop them on purpose, click in the terminal and press **Ctrl + C**.

**The two-terminal way (good for learning).** If you want to see each program's messages separately, open two terminals in the project folder:

- Terminal 1: `npm run server`
- Terminal 2: `npm run dev`

### Step 8. Look at the API by itself

With the server running, open this address in your browser:

http://localhost:3001/api/synthetics/demo/runs?from=2026-12-03&to=2026-12-03

You'll see the raw JSON the page receives: an object with `syntheticId`, `from`, `to` and a `runs` list with the 6 runs of December 3. Try changing the dates in the address bar. Try a wrong id like `/api/synthetics/nope/runs` to see a `404` error, or put `from` after `to` to see a `400` error.

On Windows you can also call it from PowerShell:

```
Invoke-RestMethod "http://localhost:3001/api/synthetics/demo/runs?from=2026-12-03&to=2026-12-03"
```

On Mac or Linux:

```
curl "http://localhost:3001/api/synthetics/demo/runs?from=2026-12-03&to=2026-12-03"
```

---

## Running it on the KodeKloud playground

A KodeKloud playground is a Linux computer in your browser. The steps are the same idea, with a few differences.

1. **Open an Ubuntu playground** and wait for its terminal.
2. **Check Node.js.** Type `node -v`. If it says "command not found" or a version below **22.12**, install a newer one: go to https://nodejs.org/en/download, pick **Linux** and **nvm**, and paste the commands it shows into the playground terminal, one at a time. Then run `node -v` again.
3. **Get the project onto the playground.** Either:
   - drag `run-history-demo.zip` into the playground's file browser (if your playground has upload), then run `sudo apt-get install -y unzip` and `unzip run-history-demo.zip`, or
   - put the project on GitHub first and run `git clone <your repo address>`.
4. **Go into the folder and install:**

   ```
   cd run-history-demo
   npm install
   ```

5. **Start both programs in playground mode:**

   ```
   npm run start:playground
   ```

   This is the same as `npm start`, but it lets the playground's web address reach the app (it adds `--host 0.0.0.0` and allows outside host names).
6. **Open the page.** Use the playground's **port** or **"View port"** button (its name depends on the lab) and enter **5173**. You only need port 5173: the page reaches the API through Vite (see "How the page talks to the server" below), so you don't need to open port 3001.
7. To check the API alone from the playground terminal, open a second terminal tab and run:

   ```
   curl "http://localhost:3001/api/synthetics/demo/runs?from=2026-12-03&to=2026-12-03"
   ```

If the page says **"Blocked request. This host is not allowed"**, you started it with `npm start` instead of `npm run start:playground`. Stop it with Ctrl + C and use the playground command.

---

## Part 3: Check that it works

The fake data is the same every time, so you should see exactly these results.

1. **Loading.** For a moment the page may say "Loading runs…" while it waits for the server.
2. **The chart.** 14 bars from 12-01 to 12-14. Green is passed runs, red is failed runs.
3. **Click a bar.** Click the bar for **12-03**. A table titled "Runs on 2026-12-03" appears with **6 runs** (5 passed, 1 failed).
4. **Drag a range.** Press the mouse down on **12-04**, hold it, move to **12-09**, and let go. A blue box covers those days and the panel shows **28 passed, 10 failed, 38 total**.
5. **Clear.** Click **Clear** to hide the panel.
6. **Live reload.** Open `src/App.tsx` in VS Code, change the text `Run history` to `My run history`, and save. The browser updates by itself.

7. **The error state.** Stop only the API server (in the two-terminal way, press Ctrl + C in Terminal 1) and reload the page. You should see a red box: "Could not load the runs" with a **Try again** button. Start the server again with `npm run server` and click **Try again**. The chart comes back.

If all seven work, the project is a success.

---

## How the code works

### How the page talks to the server

```
Browser  ──GET /api/synthetics/demo/runs──▶  Vite (port 5173)  ──passes it on──▶  API server (port 3001)
Browser  ◀────────── JSON with runs ──────────  Vite            ◀──────────────────  API server
```

1. The page (`src/App.tsx`) calls `fetchRuns()` in `src/api.ts` when it first opens.
2. `fetchRuns()` asks for `/api/synthetics/demo/runs?from=...&to=...`. That address starts with `/api`, on the same address as the page.
3. The **Vite proxy** in `vite.config.ts` sees `/api` and passes the request on to the API server on port 3001.
4. The server (`server/index.ts`) picks the runs between the two dates and sends them back as JSON.
5. The page saves them with `setRuns(...)`, and React draws the chart.

**Why the proxy?** Browsers have a safety rule called **CORS**: a page on one address (port 5173) may not read replies from another address (port 3001) unless that server says it's allowed. The proxy avoids the problem, because the browser only ever talks to port 5173. The server *also* says it's allowed (`app.use(cors(...))` in `server/index.ts`), so if you call port 3001 directly from the page, for example with `VITE_API_URL=http://localhost:3001` in a file called `.env.local`, that works too.

### `server/index.ts`: the API server

- `express()` creates the server and `app.listen(3001)` starts it.
- `app.use(cors(...))` lets the Vite page on port 5173 call it from the browser.
- `app.get('/api/synthetics/:id/runs', ...)` is the one real endpoint. `:id` is a placeholder: for `/api/synthetics/demo/runs`, `req.params.id` is `"demo"`. The dates come from `req.query.from` and `req.query.to`.
- It answers **404** for an unknown id and **400** for badly written dates, each with `{ "error": "..." }` so the page can show a helpful message.
- `app.get('/api/health', ...)` answers `{ "ok": true }`, a quick check that the server is up.
- `npm run server` uses **tsx** to run this TypeScript file directly, and restarts it when you save.

### `server/fakeData.ts`: the fake runs

- `makeRuns()` creates 4 to 9 runs for each of 14 days. Each run has a date, a time, a status (`pass` or `fail`) and a duration. These are the same runs the demo used before, they just live on the server now.
- `runsBySyntheticId` lists the monitors the server knows about. There is only one, `demo`.

### `src/data.ts`: the shapes of the data

- The `Run` type says what one run looks like. **Both the server and the page use this same type**, so if one changes the shape, TypeScript warns about the other.
- `RunsResponse` is the shape of the whole reply from the server.
- `summarizeByDay()` counts the passes and fails for each day. The chart draws one bar from each of these daily counts.

### `src/api.ts`: asking the server

- `fetchRuns(id, from, to)` builds the address, calls `fetch`, and returns the list of runs.
- If the server answers with an error code, it throws an `Error` with the server's message, so the page can show it.

### `src/App.tsx`: the page

- **Loading the runs.** Three pieces of state: `runs`, `loading` and `error`. A `useEffect` asks the server once when the page opens. While waiting, the page shows "Loading runs…". If it fails, it shows the red error box with a **Try again** button.
- **The chart** is a Recharts `BarChart` with two stacked `Bar`s, one for passed and one for failed.
- **Click and drag use the same three mouse events** on the chart:
  - `onMouseDown` remembers the day where you pressed the mouse (`dragStart`).
  - `onMouseMove` updates the day the mouse is over now (`dragEnd`).
  - `onMouseUp` decides what happened. If the start and end day are the same, it was a **click**, so we save `selectedDay`. If they are different, it was a **drag**, so we save `selectedRange`.
- **The blue box** is a Recharts `ReferenceArea` drawn from `x1` to `x2`, the first and last day of the range.
- **The table and the counts** are plain React. We `filter` the runs to the selected day or range and count how many have each status.

`useState` is how a React component remembers values. When you call a setter like `setSelectedDay(...)`, React draws the page again with the new value. `useEffect` runs code after React draws the page, which is where we start talking to the server.

### Other files you can ignore for now

- `src/main.tsx` starts React and puts `App` on the page.
- `index.html` is the single HTML page that loads everything.
- `package.json` lists the libraries and the `npm run` commands.
- `vite.config.ts` holds the Vite settings, including the `/api` proxy.
- The `tsconfig` files are settings for TypeScript. `tsconfig.node.json` covers the `server` folder.

---

## Useful commands

| Command | What it does |
| --- | --- |
| `npm install` | Downloads the libraries. Run it once, and again if `package.json` changes. |
| `npm start` | Starts the API server and the app together. |
| `npm run start:playground` | The same, for an online playground like KodeKloud. |
| `npm run server` | Starts only the API server at http://localhost:3001 and restarts on save. |
| `npm run dev` | Starts only the app at http://localhost:5173 and reloads on save. |
| `npm run build` | Checks the TypeScript for errors and makes a production version in `dist`. |
| `npm run preview` | Serves the `dist` version so you can look at it. |

## Common problems

- **`npm` is not recognized / command not found:** Node.js isn't installed, or the terminal was open before you installed it. Open a new terminal.
- **`Could not read package.json`:** the terminal is in the wrong folder. Run `cd` into `run-history-demo` (Step 5).
- **The page shows "Could not load the runs: The server answered 502" (or 500):** the app is running but the API server isn't. Start it with `npm run server`, or use `npm start` to run both.
- **`EADDRINUSE: address already in use :::3001`:** the API server is already running in another terminal. Use that one or stop it with Ctrl + C.
- **`Port 5173 is in use`:** the app is already running in another terminal. Use that one, or stop it with Ctrl + C. Vite may also pick another port like 5174; use the address it prints.
- **The page is blank:** look at the terminal and the browser's console (press F12, then click **Console**) for a red error message.

## How this maps to a real Atlas backend

This server is a stand-in. Here is what each practice piece becomes in a real backend, so you know what to ask for or look for in the Atlas code.

| In this demo | In a real Atlas backend |
| --- | --- |
| `server/fakeData.ts` makes up runs | Runs are stored in a database (or a time-series store) when each synthetic check finishes. The endpoint runs a query like "runs for monitor X where date is between from and to". |
| One monitor called `demo` | Many monitors, each with its own id. The `:id` in the address picks one. |
| Anyone can call the API | Each request must prove who it's from (a login cookie or an `Authorization: Bearer <token>` header), and the server checks that the user may see that monitor. |
| Returns every run in the range | Usually limited: a maximum date range, a page size (`?limit=100&cursor=...`), or the server sends daily counts for the chart and individual runs only for the day you click. |
| Dates are plain days like `2026-12-03` | Real APIs usually take full timestamps with a time zone, like `2026-12-03T00:00:00Z`, so a "day" is the same for everyone. |
| CORS allows `localhost:5173` | CORS allows the real web app's address. If the web app and API share one address (common), no CORS is needed at all. |
| The Vite proxy sends `/api` to port 3001 | In production there's no Vite. A web server or load balancer sends `/api/...` to the backend. Your page code doesn't change, because it already calls `/api/...`. |
| `server/index.ts` in this repo | The real backend may be in another repo and another language (Go, Java, Python...). The page doesn't care, as long as the address and the JSON shape match. |

**What to do when you get the real API:**

1. Find out its real address and the JSON it returns (ask the backend team for the API docs, or look at the browser's **Network** tab on the current History page: press F12, click **Network**, and reload).
2. If the JSON shape is different from `Run`, change the `Run` type in `src/data.ts` (or convert the reply inside `fetchRuns()` in `src/api.ts`).
3. Point the page at it. Either change the proxy target in `vite.config.ts`, or set `VITE_API_URL` in `.env.local`.
4. Add the login token to the `fetch` call if the API needs one.

The rest of the page (the chart, click, drag, loading and error states) stays the same.

## Next steps toward the real ticket

- Swap the practice server for the real History tab API (see the section above).
- Let the user pick the date range for the request (for example two date pickers), so the page asks the server for exactly the days it needs. This also lets keyboard users select a range without a mouse.
- Check the ticket text for details this demo guesses at, like which columns the runs table needs and whether a click should open a run's details.
