# Habit Tracker

A simple, single-page vanilla JavaScript personal habit tracker.

## Features

- **Add Habits**: Set a name, choose a color, and define a weekly target (1-7 days).
- **14-Day Grid**: Track your progress over the last 14 days.
- **Daily Check-off**: Click a cell to toggle completion. Future days are disabled.
- **Streaks**: View your current consecutive day streak.
  - *Streak Rule*: A streak is defined as consecutive days of completion, ending either today or yesterday.
- **Weekly Summary**: See your current weekly completion count vs. your target for each habit, and a total summary of all completions this week.
- **Filters**: Filter habits by color or show only those currently behind their weekly target.
- **Theme**: Toggle between light and dark modes (persisted via localStorage).
- **Persistence**: All data is saved locally in your browser using `localStorage`.

## How to Run

1. Clone or download this repository.
2. Open `index.html` in any modern web browser.
3. No server or installation required!

## File Structure

- `index.html`: The main entry point and HTML structure.
- `style.css`: Styles for the application, including dark mode support.
- `src/`:
  - `app.js`: Main application logic and event orchestration.
  - `constants.js`: Shared constants like colors and storage keys.
  - `logic.js`: Pure functions for streaks, weekly counts, and filtering.
  - `storage.js`: Wrapper for `localStorage` operations.
  - `ui.js`: Functions for rendering and DOM manipulation.
