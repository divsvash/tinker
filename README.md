# tinker town

A small town of lessons about computers and numbers, for a kid to poke at. Eight houses on one street, each one a short game: tidy a desk of files, answer four questions about folders, draw something and save it, spell a word with eight switches, add up with a basket, fit shapes into holes, walk a robot through a list of instructions, and finish a pattern.

React, Vite, no backend. Progress is remembered in the browser.

## Run it

```bash
npm install
npm run dev
```

Then open the address it prints, usually http://localhost:5173.

Other commands:

```bash
npm test        # the pure logic: the program interpreter, the pattern maker, the spring, progress storage
npm run build   # static build into dist/
npm run preview # serve the build locally
```

## The houses

| house | what the kid does | finishes when |
| --- | --- | --- |
| tidy the desk | drags six files into the right folder | every file is filed |
| quick quiz | answers four questions about files and folders | the last question is answered |
| saving stuff | draws on a sheet, saves it, then pulls the plug | the drawing comes back after the power cut |
| bits + bytes | flips eight switches to spell A, H, i | the word strip is full |
| adding up | drags blocks into a basket until it bundles a ten | 3 + 2 and then 6 + 7 |
| shapes | drags four shapes into their holes | every hole is filled |
| a program | builds a list of steps and turns, then runs it | the robot reaches the goal |
| patterns | picks what comes next in four sequences | the last pattern is finished |

## How it is built

```
src/
  main.jsx                 mounts the app
  App.jsx                  sky, street, one screen per lesson
  lessons/registry.js      the street: one entry per house
  home/                    the street screen, house art, one tile
  lessons/<house>/         one component per house, its data, its logic
  components/              buddy, speech bubble, buttons, finish card, icons, backdrop
  hooks/                   drag + spring, mood, transient classes, on-show
  lib/                     sound, confetti, progress storage, spring maths, small helpers
  styles/                  one stylesheet per area, imported in cascade order
```

Three rules keep it from growing into one file again:

**A house is a component and a registry entry.** `src/lessons/registry.js` holds the id, the name on the house, an icon, the roof/wall/door colours, the component and a `locked` flag. The street, the note underneath it, the routing and the progress count all read from that list. To add a lesson: write the component, add one entry. Nothing else changes.

**One drag for every house.** `useDragSpring` lifts an item, springs it after the finger with a tilt, and resolves the drop through a small plan the house returns: fly to a point and then commit, settle into a new parent, or spring back. The physics is a separate pure function in `lib/spring.js`, so it can be tested without a browser. The desk, the blocks and the shapes all share it, including the FLIP animations when items land somewhere new.

**The look lives in CSS, the behaviour lives in React.** The stylesheets are the original ones, split by area and imported in the same order as the single file they came from, so the cascade behaves the same. Screens stay mounted and are shown or hidden with a class, so a house keeps its state while the kid walks back to the street.

Progress is a list of finished house ids in `localStorage` (`tinkertown.done.v3`). The old v2 list is read and migrated once, so progress from the single-file build survives.

## Deploying to GitHub Pages

The build takes its base path from one place, `BASE_PATH`, read in `vite.config.js`. Nothing else in the project knows the repository name.

- Local dev and a custom domain: leave it unset (`/`).
- Project page (`https://<user>.github.io/<repo>/`): build with `BASE_PATH=/<repo>/ npm run build`.

`.github/workflows/deploy.yml` does this for you. On a push to `main` it installs, runs the tests, builds with the base path derived from the repository name, and publishes `dist` with the official Pages actions. Turn Pages on once in the repository settings with "GitHub Actions" as the source; after that every push deploys.

Once the repository URL is known, the only things to set are:

1. In `package.json`, nothing. The name there is only a label.
2. If you deploy by hand instead of with the workflow, pass `BASE_PATH=/<repo>/`.
3. If you use a custom domain, set `BASE_PATH=/` and add the domain in the repository's Pages settings.

Routing is hash based (`#desk`, `#patterns`), so deep links work on Pages without any rewrite rules.

## Limits

- Everything is local. There is no backend, no account, no analytics.
- Progress is per browser and per origin. Clearing site data resets the town.
- Sound is generated in the browser and needs one tap or key press before the browser lets it play.
- The two newest houses, "a program" and "patterns", have two levels and four rounds. They are the shortest of the eight.
