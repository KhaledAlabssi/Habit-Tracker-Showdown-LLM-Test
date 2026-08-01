# Habit Tracker

A personal habit tracker single-page web app. Built with vanilla HTML, CSS, and JavaScript — no frameworks or build tools required.

## How to Run

**Option 1 — Direct in browser:**
Open `index.html` in any modern browser (Chrome, Firefox, Edge, Safari).

**Option 2 — Local dev server (recommended):**
```bash
# If you have Python installed:
python -m http.server 8000

# Or with Node.js:
npx serve .
```
Then open `http://localhost:8000` in your browser.

## Features

- **Add habits** — Name, colour (8-palette), and weekly target (1–7 days). Validates for empty names, duplicates, and out-of-range targets.
- **14-day check-off grid** — Last 14 days with today rightmost. Click any checkbox to toggle. Future days are blocked.
- **Edit & delete** — Edit name, colour, and target via modal. Delete with confirmation dialog (removes all history).
- **Streaks** — Per-habit current streak (consecutive completed days counting backwards from today or yesterday).
- **Weekly count** — Shows "done/target this week" per habit and a total across all habits.
- **Filters** — Filter by colour and/or "behind target" status. Filters combine.
- **Dark/light theme** — Toggle persisted in localStorage.

## Streak Rule

The current streak is the count of consecutive completed days counting backwards from today (if today is checked) or yesterday (if today is not checked). The streak breaks at the first uncompleted day going backwards. Example: if Mon–Fri are done, Sat is missed, and Sun–Tue are done, the streak on Wednesday is 4 (Sun, Mon, Tue + counting backwards from today).

## "Behind Target" Rule

A habit is considered behind target if its completed days this week (Monday–today) is less than the proportional share of its weekly target. For example, a habit with target 5 is expected to have ~2.5 completions by Thursday (5/7 × 4 days). If it has only 1, it's behind.

## File Structure

```
index.html          — Main HTML structure, modals, form layout
css/
  style.css         — All styles with CSS custom properties for theming
js/
  storage.js        — localStorage read/write (habits, theme)
  models.js         — Data models, streak/weekly/behind-target calculations
  filters.js        — Filter state and logic (colour + behind-target)
  render.js         — UI rendering (grid, summary, filters, theme toggle)
  app.js            — Event wiring, form handling, modal control
README.md           — This file
```

## Data Persistence

All data is stored in the browser's `localStorage`:
- `habit-tracker-habits` — Array of habit objects
- `habit-tracker-theme` — Current theme (`light` or `dark`)

No data is sent to any server.
