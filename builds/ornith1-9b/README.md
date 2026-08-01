# Habit Tracker

A personal habit tracker built with vanilla HTML, CSS, and JavaScript. No framework, no backend — just a clean, usable app that runs entirely in the browser.

## How to Run

1. Open the folder in any web browser by double-clicking `index.html`.
2. Or use a local dev server (e.g. `python -m http.server` or `npx serve`).

No build step, no dependencies, no server required.

## Features

### Add Habit
- Enter a habit **name** (required, validated against empty and duplicates).
- Pick a **colour** from a fixed palette of 8 colours.
- Set a **target days per week** (required, integer 1–7, validated on submit).
- Visible error feedback for invalid input.

### Daily Check-off Grid
- Each habit is a row with **the last 14 days** as cells, today rightmost.
- Click a cell to **toggle done/not-done** for that habit on that day.
- **Future days are greyed out** and cannot be toggled.
- All 14 days are shown (today rightmost).
- Today's column has a distinctive blue border.

### Edit and Delete
- **Edit**: Click "Edit" to open a modal to change name, colour, and target in place.
- **Delete**: Click "Delete" to confirm with a modal before removing the habit and its history.

### Streaks & Summary
- **Per-habit streak**: Consecutive days done, ending today or yesterday. A streak of 1 means today (or yesterday) is done but the day before was not.
- **Per-habit weekly count**: e.g. "3/5 this week" — shows how many days this week are checked off vs. the target.
- **Overall summary**: Total check-offs this week across all visible habits, total habits, total target days.
- All numbers update immediately when cells are toggled.

### Filters
- **Filter by colour**: Select a colour from a dropdown; all habits of other colours are hidden.
- **Behind target**: Toggle to show only habits behind their weekly target (fewer check-offs this week than target).
- Filters **combine** — you can filter by colour AND behind-target simultaneously.

### Theme
- **Dark/light mode** toggle in the header.
- Theme preference is **persisted** in `localStorage` and survives reloads.

## Streak Rule

A streak is the number of **consecutive days** where the habit is marked done, ending on **today or yesterday**. The algorithm:

1. Sort all done days in descending order (newest first).
2. Start from the newest done day. If it's today or yesterday, count = 1.
3. Walk backwards through the sorted list. For each step, check if the current date is exactly 1 day before the previous date.
4. If consecutive, increment the streak. If there's a gap (2+ days apart), reset the streak to 0 (unless the streak was already 1, in which case it stays 1 — a single done day counts as a streak of 1).

## Code Structure

| File       | Description                                         |
|------------|-----------------------------------------------------|
| `index.html` | App markup — header, filters, forms, modals, grid   |
| `styles.css` | All styling, CSS variables for theming, responsive   |
| `app.js`     | Logic split into: Storage, Date Utilities, Streak, Filters, Data Management, Render, Event Handlers |
| `README.md`  | This file                                           |

## Storage

All data is persisted in `localStorage` under the key `habit-tracker-data`. Each habit stores:
- `id` — unique identifier
- `name` — habit name
- `colour` — colour string
- `target` — integer (1–7)
- `doneDays` — array of `{ date, done }` objects for the last 14 days
- `createdAt` — date string

The theme is stored separately under `habit-tracker-theme`.
