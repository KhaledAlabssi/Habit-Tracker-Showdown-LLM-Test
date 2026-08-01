# Habit Tracker

A simple, vanilla HTML/CSS/JS habit tracker that persists data in your browser's localStorage.

## Features
- **Add Habits**: Set a name, choose a color, and a weekly target (1-7 days).
- **Daily Check-off**: A 14-day grid showing your progress. Click a cell to toggle completion.
- **Streaks & Summary**: Automatically calculate your current streak (consecutive days ending today or yesterday) and your weekly completion status.
- **Filters**: Filter habits by color or show only those that are "behind" their weekly target.
- **Edit/Delete**: Update your habits or remove them entirely with confirmation.
- **Theme**: Toggle between light and dark modes.

## How to Run
1.  Download the project files.
2.  Open `index.html` in any modern web browser.
3.  No backend or build step is required!

## File Structure
- `index.html`: The main entry point.
- `styles.css`: Application styling.
- `js/`:
    - `app.js`: Main application logic and event handling.
    - `habits.js`: Data models and core business logic (streaks, progress).
    - `renderer.js`: DOM manipulation and rendering logic.
    - `storage.js`: LocalStorage interaction.

## Streak Rule
The current streak is defined as the number of consecutive days done, ending today or yesterday. If neither today nor yesterday was completed, the streak is 0.
