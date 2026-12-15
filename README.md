# Shoot Turn

A minimalist modern ricochet puzzle web game built for mobile portrait screens and tablets.

Live demo: https://shoot-turn.wusper.com

## Gameplay

- Starts immediately upon opening the page.
- Each stage gives you 3 bullets; running out of bullets ends the round.
- Drag anywhere on the screen and release to fire in the direction measured from your drag start point.
- A red sightline extends from the player to the first wall without previewing reflections, while fired bullets bounce indefinitely.
- While a bullet is in flight, switch between 1x, 3x, and 10x speed. Bullets flying longer than 60 seconds time out and are deducted.
- Hit the target to clear the stage; hit yourself for an immediate defeat.

## Tech Stack

- Vanilla HTML5 Canvas, CSS, and JavaScript (zero runtime dependencies).
- Continuous Minkowski-expanded swept collision detection for tunnel-free ricochets at high speed.
- Deployed via Cloudflare Pages.

## License

MIT
