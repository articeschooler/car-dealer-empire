# Car Dealer Empire
Text-driven car dealership sim with a living 3D dealership. Portrait web app, no build step.

- `js/engine.js` rules, `js/story.js` events, `js/scene.js` 3D dealership, `js/main.js` interface, `js/store.js` cosmetic shop
- Run: `python3 -m http.server 8123`, then open http://localhost:8123
- Test: `npm test` and `npm run balance`
- Host on Cloudflare Workers: `npx wrangler deploy` (settings are in `wrangler.jsonc`)

See DESIGN_REDESIGN.md and IMPLEMENTATION_CHECKLIST.md.
