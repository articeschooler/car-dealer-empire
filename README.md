# Car Dealer Empire
Text-driven car dealership sim with a living 3D dealership. Portrait web app, no build step.

- `js/engine.js` rules, `js/story.js` events, `js/scene.js` 3D dealership, `js/main.js` interface, `js/store.js` cosmetic shop
- Run: `python3 -m http.server 8123`, then open http://localhost:8123
- Test: `npm test` and `npm run balance`
- `worker/index.js` save server, `js/cloud.js` the game's side of it

## Hosting
Connected to Cloudflare, every push to `main` runs the tests and then updates the live game. If a test fails, the live game stays as it was. The save database is created on the first deploy. Settings are in `wrangler.jsonc`. To run the whole thing locally: `npx wrangler dev`.

See DESIGN_REDESIGN.md and IMPLEMENTATION_CHECKLIST.md.

## Android app

`android/` is a small app that opens the live site full screen (a Trusted Web Activity). Game updates reach it through the site, so it only needs a new build when something in `android/` changes, such as the web address, icon or Android version.

- **Build:** GitHub, Actions tab, "Android app". It runs on every change to `android/` and can be started by hand. The result, `android-unsigned`, holds an `.apk` and an `.aab`.
- **Signing:** the upload key is private and is not in this repository. Never add it.
- **Site link:** `.well-known/assetlinks.json` lists the keys the site trusts. After the first upload to Google Play, add the "App signing key" SHA-256 fingerprint from Play Console there, or the app shows an address bar.
- **Offline:** `sw.js` keeps a copy of the game on the phone. New files must be added to its list; a test checks this.
