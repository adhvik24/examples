# Stopwatch

A minimal stopwatch web app — single `index.html` with no dependencies, no build step.

## Features

- **Start / Stop** — toggle the timer with one button.
- **Lap** — record a split while the timer is running. Each lap shows both its individual split time and the cumulative elapsed time.
- **Reset** — clear the timer and all recorded laps.
- Best and worst laps are highlighted automatically once two or more laps have been recorded (green border = fastest, red border = slowest).
- Millisecond-precision display updated via `requestAnimationFrame`.

## Usage

Open `index.html` directly in any modern browser — no server required.

```bash
open stopwatch/index.html        # macOS
xdg-open stopwatch/index.html   # Linux
# or drag the file into your browser
```

To serve it locally:

```bash
cd stopwatch
python3 -m http.server 8080
# then visit http://localhost:8080
```

## Structure

```
stopwatch/
├── index.html   # All HTML, CSS, and JS in one file
└── README.md
```
