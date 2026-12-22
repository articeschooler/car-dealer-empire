# Car Dealer Empire
Text-driven car dealership sim with a living 3D dealership. Portrait web app, no build step.

- `js/engine.js` rules, `js/story.js` events, `js/scene.js` 3D dealership, `js/main.js` interface, `js/store.js` cosmetic shop
- Run: `python3 -m http.server 8123`, then open http://localhost:8123
- Test: `npm test` and `npm run balance`
- `worker/index.js` save server, `js/cloud.js` the game's side of it

## Hosting
Connected to Cloudflare, every push to `main` runs the tests and then updates the live game. If a test fails, the live game stays as it was. The save database is created on the first deploy. Settings are in `wrangler.jsonc`. To run the whole thing locally: `npx wrangler dev`.

See DESIGN_REDESIGN.md and IMPLEMENTATION_CHECKLIST.md.
