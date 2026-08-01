# Habit Tracker

A small personal habit tracker: one page, vanilla HTML/CSS/JavaScript, no framework, no
backend, no build step. Everything you enter is stored in your browser's `localStorage`.

---

## How to run

**Option A — just open the file**

Double-click `index.html`, or drag it into a browser. The scripts are plain
`<script src>` tags (no ES modules), so this works from a `file://` URL with no server.

**Option B — a local static server** (recommended if your browser restricts storage on
`file://`)

```bash
# from the project folder — pick whichever you have
python -m http.server 8000
npx serve .
php -S localhost:8000
```

Then open <http://localhost:8000>.

There is nothing to install and no npm dependencies of any kind.

> If your browser blocks local storage entirely, the app still runs but shows a red
> banner and forgets everything when the tab closes. Serving over `http://localhost`
> fixes this.

---

## Features

**Add a habit**
- Name (required), a colour from a fixed 7-colour palette, and a target of 1–7 days
  per week (required).
- Validation with visible, inline error messages: empty name, duplicate name
  (case-insensitive, so "Run" and "run" clash), names over 60 characters, and targets
  that are missing, non-integer, or outside 1–7. Focus jumps to the offending field.
  Nothing is saved unless every field is valid.

**14-day check-off grid**
- One row per habit, 14 columns — oldest on the left, **today rightmost**.
- Click a cell to toggle that day done / not done. Cells are real buttons, so Tab +
  Enter/Space work too.
- Today's column is tinted and outlined so it stands out.
- Future days cannot be toggled. Because today is the rightmost column, no future cell
  is ever drawn in the first place; on top of that, `habits.toggleDay()` rejects any
  date after today outright, so the rule holds no matter what the DOM says. (The
  renderer also has a disabled/dashed style for future cells, kept as a guard in case
  the window is ever widened.)
- Every change is written to `localStorage` immediately.

**Edit and delete**
- **Edit** opens a modal with the same name / colour / target fields and the exact same
  validation rules as the add form. Renaming or recolouring keeps the habit's history.
- **Delete** opens a confirmation modal that names the habit and says how many recorded
  days will be erased. Deleting removes the habit and all of its history.

**Streaks and summary**
- Per habit: current streak and `n/target this week`, colour-coded green (on pace) or
  red (behind).
- Overall: total check-offs this week across all habits, the combined weekly target,
  and the date the current week began.
- All numbers are recomputed from stored data on every render, so they update the
  instant you click a cell.

**Filters**
- Filter by colour.
- "Behind target only" toggle.
- The two combine — picking *Green* and *Behind target only* shows green habits that
  are behind, not the union of both. A "Clear filters" button appears whenever a filter
  is active.
- Filters are view state and are deliberately **not** persisted across reloads.

**Theme**
- Dark / light toggle, persisted in `localStorage`. Before you ever touch the toggle it
  follows your OS preference. The saved theme is applied by a tiny inline script in
  `<head>`, so there is no white flash on load for dark-mode users.

---

## The rules, precisely

### Current streak

> **The streak is the number of consecutive days with a check-off, counting backwards
> from today if today is ticked, or from yesterday if it is not. It stops at the first
> day without a check-off. If neither today nor yesterday is ticked, the streak is 0.**

The one-day grace period exists because a day that simply hasn't happened yet shouldn't
make an intact streak read as broken all morning. Examples, with today = Wednesday:

| Ticked days                | Streak | Why                                              |
| -------------------------- | ------ | ------------------------------------------------ |
| Mon, Tue, Wed              | 3      | Runs back from today                             |
| Mon, Tue (Wed not yet)     | 2      | Grace period: counts back from yesterday         |
| Mon, Wed (Tue missed)      | 1      | Today ticked, but Tuesday breaks the chain       |
| Mon (Tue and Wed missed)   | 0      | Neither today nor yesterday is ticked            |

### The week

Weeks run **Monday → Sunday**. `3/5 this week` means three check-offs since the most
recent Monday, against a target of five.

### "Behind target"

A habit counts as behind when it is behind the *pace* needed to hit its target, prorated
over the days of the week that have started:

```
expected = ceil(target × dayOfWeek / 7)      // Monday = 1 … Sunday = 7
behind   = completedThisWeek < expected
```

Without proration every habit would read as "behind" every Monday morning, which makes
the filter useless for most of the week. On Sunday the formula reduces to the obvious
`completed < target`.

### The overall summary

The summary counts **all** habits, not just the ones currently visible — filters change
which rows you see, not what your week actually was.

---

## Files

```
index.html          Markup: header, add form, filter bar, grid containers, both dialogs.
                    Also the inline pre-paint theme script.
css/styles.css      All styling. Both themes are custom properties on :root, swapped by
                    the [data-theme] attribute; no component rule hardcodes a colour.
js/palette.js       The fixed colour palette. Single source of truth — habits store a
                    palette id, everything else resolves the hex through here.
js/dates.js         Date maths in local time: "YYYY-MM-DD" day keys, the 14-day window,
                    Monday week boundaries, display labels.
js/storage.js       The only module that touches localStorage. Loads, sanitises and
                    saves one JSON document.
js/habits.js        Habit CRUD and the validation rules shared by the add form and the
                    edit dialog.
js/stats.js         Streaks, weekly counts, expected pace, behind-target, week summary.
                    Pure functions of the stored log.
js/filters.js       Filter view-state and the single combined predicate.
js/render.js        Everything that writes to the DOM.
js/app.js           Bootstrap and event wiring.
```

Each file attaches one object to a single `window.HT` namespace (`HT.dates`,
`HT.storage`, `HT.stats`, …) and is loaded with an ordinary `<script>` tag, which is what
keeps `file://` working without a bundler.

### Data shape

One `localStorage` key, `habit-tracker:v1`:

```jsonc
{
  "version": 1,
  "theme": "dark",              // or "light", or null = follow the OS
  "habits": [
    {
      "id": "h_k3f9d2p",
      "name": "Read 20 pages",
      "color": "blue",          // a palette id from js/palette.js
      "target": 5,              // 1–7
      "createdAt": "2026-07-20",
      "log": { "2026-07-27": true, "2026-07-28": true }
    }
  ]
}
```

A day is "done" purely by being present in `log`; un-ticking deletes the key rather than
storing `false`. Everything read back is run through a sanitiser, so a truncated or
hand-edited value degrades to sensible defaults instead of breaking the page.

### Notable implementation details

- **Local time, never `toISOString()`.** Day keys are built from `getFullYear` /
  `getMonth` / `getDate`. `toISOString()` converts to UTC first, which silently shifts
  the day for anyone west of Greenwich.
- **One write path.** Every mutation goes through `commit()` in `js/app.js`: mutate →
  save → full re-render. Nothing is cached, so nothing can drift out of sync.
- **Names are never inserted as HTML.** Rows are built with `createElement` /
  `textContent`.
- **Left open past midnight?** A 30-second poll notices the date changed and re-renders,
  so the window, today's column and the weekly counts roll over on their own.

---

## Not included (deliberately out of scope)

No accounts, no backend, no reminders or notifications, no charting library, no data
export, and no npm runtime dependencies.
