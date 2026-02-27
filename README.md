# Mystery Prize Game

A 3-level browser-based mystery prize game. Complete all challenges to reveal the secret prize!

## Levels

1. **Memory Match** — Find all 4 matching emoji pairs on a card grid
2. **Speed Math** — Solve 5 quick arithmetic problems
3. **Reaction Test** — Click when the circle turns green in under 400ms

## Screenshot

<!-- Add a screenshot here -->
<!-- ![Mystery Prize Game](screenshot.png) -->

## Setup

No build step required — this is a static site.

### Quick start

```bash
npx serve .
```

Then open [http://localhost:3000](http://localhost:3000) in your browser.

### Alternative

Open `index.html` directly in any modern browser.

## Project Structure

```
mystery-prize-game/
├── index.html          # Main game page
├── css/
│   └── style.css       # All styles
├── js/
│   ├── game.js         # Game logic (levels, win screen, confetti)
│   └── particles.js    # Background canvas particle animation
├── package.json
├── .gitignore
├── LICENSE
└── README.md
```

## License

MIT
