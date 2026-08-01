# Habit Tracker

A personal habit tracker built with vanilla HTML, CSS, and JavaScript. No build tools, no frameworks — just open it in a browser and go.

## How to Run

1. Clone or download this repository.
2. Open `index.html` in your browser by double-clicking it, or serve it with a local server:

```bash
# Using Python
python -m http.server 8000

# Using Node.js (if available)
npx serve .

# Using PHP
php -S localhost:8000
```

3. Navigate to `http://localhost:8000` (or the port shown).

That's it. No installation steps, no `npm install`.

## Features

### Add Habit
- Enter a name (required), pick a colour from a 10-colour palette, and set a target (1–7 days per week).
- Validates that the name is non-empty, unique (case-insensitive), and the target is a valid integer. Visible error messages appear below each field.

### Daily Check-Off Grid
- Each habit shows a row of 14 cells representing the last 14 days (oldest on the left, today on the right).
- Click a cell to toggle done/not-done.
- Future dates cannot be toggled (shown dimmed).
- Today's column is highlighted with a blue border.

### Edit and Delete
- **Edit:** Click "Edit" to open a modal where you can change the habit's name, colour, and target. Same validation as adding a new habit.
- **Delete:** Click "Delete" to confirm removal. Confirmation removes the habit and all its history.

### Streaks & Weekly Summary
- **Current streak:** Consecutive days the habit has been done, counting backwards from today (or yesterday if today isn't done yet). If neither today nor yesterday is done, the streak is 0. See the streak rule below.
- **Weekly completion:** Shows how many days out of the target have been completed in the current ISO week (e.g., "3/5 this week").
- **Overall summary:** Total check-offs across all habits for the current week vs. the combined target.
- All numbers update immediately when you toggle a cell.

### Filters
- **Colour filter:** Click a colour swatch to show only habits of that colour. Click the hatched "All" swatch to reset.
- **Behind-target filter:** Toggle the checkbox to show only habits that haven't yet met their weekly target.
- Both filters combine with AND logic.

### Dark/Light Mode
- Click the moon/sun icon in the header to toggle between dark and light themes.
- Your preference is saved in localStorage and persists across reloads.

## Streak Rule

A habit's current streak is calculated as follows:

1. If **today** is done, count consecutive days backwards from today.
2. If **today is not done** but **yesterday is done**, count consecutive days backwards from yesterday.
3. If **neither today nor yesterday** is done, the streak is **0**.

This means you have a "grace day" — if you forget today, your streak doesn't drop until tomorrow.

## File Structure

```
index.html          # Main HTML file with all UI structure
css/
  styles.css        # All styles, including dark/light theme variables
js/
  storage.js        # localStorage wrapper: get/save habits and theme
  streak.js         # Streak calculation, weekly completion, date utilities
  filters.js        # Colour and behind-target filtering logic
  render.js         # DOM rendering: forms, grids, summary, theme icon
  app.js            # Main app logic: validation, event handlers, init
README.md           # This file
```

### Module Responsibilities

| File | Responsibility |
|------|---------------|
| `storage.js` | Reading/writing habits and theme to localStorage |
| `streak.js` | Date utilities, current streak calculation, weekly completion |
| `filters.js` | Combining colour and behind-target filters |
| `render.js` | Building and updating DOM elements (forms, grids, summary) |
| `app.js` | Adding/toggling/deleting/editing habits, validation, event wiring |

## Colour Palette

The app uses a fixed 10-colour palette: `#007aff`, `#34c759`, `#ff9500`, `#ff3b30`, `#af52de`, `#ff2d55`, `#5ac8fa`, `#4cd964`, `#ffcc00`, `#8e8e93`.
