# Housemouse

[Play in your browser](https://andeplane.github.io/demos/housemouse/) · [Customize it for your own house](CUSTOMIZE.md) · [Project guide](https://andeplane.github.io/projects/housemouse/)

Housemouse is a mouse-sized adventure through a 3D recreation of my house, built from a video walkthrough **using GPT-6.3 Astra**. Climb furniture, squeeze through hidden passages and follow a story that starts in a matchbox. In free exploration, choose a toy and explore at your own pace. The game uses TypeScript, Three.js and Vite and runs in the browser without a backend.

## Screenshots

**Kitchen**

![Looking down the kitchen aisle between the oven and the sink, with a ladder up to the counter](docs/screenshots/kitchen.webp)

**Living room**

![A toy figure on the living room floor beside the red sofa, round coffee table, and armchair](docs/screenshots/living-room.webp)

**Downstairs bathroom**

![Looking up at the wall-mounted toilet, sink cabinet, and ladders in the downstairs bathroom](docs/screenshots/bathroom.webp)

## How to play

The game opens in English. Choose **English** or **Norsk** on the title screen. Select **Play** for the story or **Free exploration** to pick a toy and a starting point. Follow the golden arrow to the next story objective and approach objects to see what you can do with them.

| Action | Keyboard and mouse | Touch |
| --- | --- | --- |
| Move and sprint | WASD and hold Shift to sprint | Drag the stick and pull farther to sprint |
| Look | Click the scene to capture the mouse, or use the arrow keys | Drag the scene outside the controls |
| Jump | Space | Up arrow |
| Climb | Move towards a ladder while looking up or down | Move towards a ladder while dragging the view up or down |
| Crouch | Hold Ctrl | Enter a low passage to duck automatically |
| Use the displayed action | E or left click with the mouse captured | Gold action button or crosshair |
| Change camera in free exploration | C or V | Camera button |
| Pause | Escape | Pause button |

## Run locally

Use Node.js 22.22 or newer. Run these commands from the repository root and open the URL that Vite prints.

```sh
npm ci
npm run dev
```

The game loads the bundled [house manifest](public/house.json) and `public/house.bin`. The editable Three.js furnishings are in [house/collection](house/collection). A fresh clone has the files it needs to run and build.

## Build and check

- `npm run build` type-checks the source and creates the production site in `dist/`.
- `npm run check` runs the import boundary checks, builds the game and runs the TypeScript tests.
- `npm run test:browser` exercises the production build with Playwright Chromium. Run `npx playwright install chromium` to install the browser, then run `npm run build` before the browser tests. The harness saves screenshots in `qa/`.
