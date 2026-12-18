# Set Housemouse in your own house

Start with a single room you know well. A walkthrough gives GPT-6.3 Astra visual references for the room and its objects. You’ll use those references to edit the Three.js game, then walk the route in free exploration.

## 1. Get the game running

Install Node.js 22.22 or newer and clone the public game repository. Start the dev server and open the URL it prints.

```sh
git clone https://github.com/andeplane/housemouse.git
cd housemouse
npm ci
npm run dev
```

Try a small edit before changing the house. In the `places` array in [src/exploration.ts](src/exploration.ts), replace the **Piano** entry with this row.

```ts
[tr('Ved pianoet', 'By the piano'), 0.491, 0.766, -4.312, 0.25, -0.5],
```

Reload and choose **Free exploration**, **By the piano**, then **Explore!**. The destination has a new label and the starting view turns by 0.25 radians. The player’s starting position stays the same.

## 2. Film a room and give Astra the references

Film a slow walkthrough from the door. Pan across the walls and pause on the floor, doorway, furniture supports and any ledges you want the mouse to reach. Include a few low shots to show the gaps under furniture. Write down a handful of measured dimensions in metres, such as room width, door opening, table height and clearance under the sofa. A measured sketch helps with the walls and turns that the camera misses.

Open the clone in your coding workspace and use GPT-6.3 Astra. Attach the walkthrough if your chat supports video uploads, or share timestamped stills and your sketch. Keep raw footage and source reference files outside the repository and web root. You can start with this prompt.

> Adapt this Housemouse clone to one room using my walkthrough and measured sketch. Read `CUSTOMIZE.md`, `src/house.ts`, `src/map.ts`, `src/exploration.ts` and `house/collection/catalog.ts` before editing. First give me a room layout in metres and flag uncertain dimensions. Use Y as height and show how your chosen origin maps to Three.js coordinates. Then build the floor, walls, door opening and two recognizable objects for one playable free-exploration route. Include collision boxes, a safe starting point and one reachable ledge or ladder. Keep the first change small enough to walk through in the browser, and list the files you changed and how to test it.

## 3. Build the room in the game

| Change | Where to work |
| --- | --- |
| Add or replace furniture and toys | [house/collection](house/collection) discovers each group’s `items.ts`. A `HouseItem` supplies a stable `id`, a Three.js model factory and a position `at` in `[x, y, z]` metres. Local model origins are at the base centre. `yaw` rotates around Y in radians. Add local collision `boxes` for solid surfaces. |
| Replace the room shell | [src/house.ts](src/house.ts) loads the packed visible geometry and sends its bounds to [src/map.ts](src/map.ts). For a first room you can build the new shell in Three.js. Wire it into the house-loading path and supply matching floor and wall collisions. Update the existing layout-specific panels, openings and visibility rules for the new room. |
| Set routes and landmarks | Change the free-exploration entries in [src/exploration.ts](src/exploration.ts) and the collision and ladder routes in [src/map.ts](src/map.ts). If you adapt the story, update chapter checkpoints, objectives and interactable positions in the chapter files, starting with [src/opening.ts](src/opening.ts) and [src/kitchen.ts](src/kitchen.ts). The story assumes the bundled layout. |
| Adjust lighting | [src/main.ts](src/main.ts) sets the ambient light and places point lights at specific world coordinates. Move those lights as you change the layout. |

Video is a modeling reference. A new layout requires changes to the geometry, collision and gameplay coordinates. The bundled shell files are ready to use. The optional packer, [scripts/house.mjs](scripts/house.mjs), runs with `node scripts/house.mjs` and rewrites `public/house.json` and `public/house.bin`. It expects a matching `house/model/Home.glb` export in metres, Y-up, with world transforms baked and the mesh layout and names the script expects. Its material, collision and passage rules are specific to this house. For a different GLB, adapt those rules and the game’s layout code before packing.

## 4. Verify from mouse height

- **Scale and lighting.** Compare the in-game door opening and furniture heights with your measurements. Look under the furniture and into corners from the mouse’s view to make sure the route is readable.
- **Collision and routes.** Walk into walls and approach furniture from several sides. Go through the doorway in both directions. Try each jump and ladder and check that the player lands on the visible surface.
- **Anchors and input.** Start from each edited destination and check the direction you face. If you edited the story, use each new action and reload the checkpoint. Try the route with both keyboard and touch controls.

Run `npm run check` after the edits. For changes that move story or tour routes, update the affected expectations in [tests](tests) and run `npm run test:browser` with Playwright Chromium installed. See the [README](README.md) for the commands.
