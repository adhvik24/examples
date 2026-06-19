# Stopwatch

A minimal, self-contained stopwatch web app — a single HTML file with no build step or dependencies.

## Features

- **Start / Stop** — begin and pause timing at any point
- **Lap** — record split and cumulative times while the stopwatch runs
- **Reset** — clear the timer and all laps back to zero
- **Lap highlights** — fastest split shown in green, slowest in red
- Millisecond precision display updated every animation frame

## Usage

Open `index.html` directly in any modern browser — no server required.

```bash
open stopwatch/index.html        # macOS
xdg-open stopwatch/index.html    # Linux
# or just double-click the file in your file manager
```

## File structure

```
stopwatch/
├── index.html   # entire app — HTML, CSS, and JS all inline
└── README.md
```
