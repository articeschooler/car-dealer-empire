# Car Dealer Empire

A casual 3D car dealership tycoon that runs in the browser. Buy cars at auction, fix them up, haggle with buyers and grow from a driveway to an empire campus.

## Run it
Any static web server works: `python3 -m http.server` in this folder, then open the address on a phone or computer. No build step.

## Files
- `js/engine.js` game rules, money, saves. No graphics, so it can be tested alone.
- `js/models.js` cars, people, trees and signs, all built in code.
- `js/world.js` the city, camera, driving, traffic and car photos.
- `js/people.js` jointed characters built from a small look description (hair, clothes, hats, glasses).
- `js/store.js` the shop. `TEST = true` makes everything free and connects no payment system.
- `js/main.js` screens, controls, minigames, sound.
- `style.css` the look. `vendor/` three.js 0.186.0 (MIT) and the Fredoka and Nunito fonts (OFL).

## Test
- `npm test` runs the rule tests, including random-command runs that check the books always balance.
- `npm run balance` plays simulated careers to check pacing.

## Host on Cloudflare
Connect this repo to a Worker. `wrangler.jsonc` already serves the folder. Every push updates the live game.

## Controls
Phone: left thumb moves, right thumb looks, pinch zooms, big yellow button acts. Computer: WASD or arrows, drag to look, E to act.

## Different from the original plan
- Web app with three.js instead of Unity, so it can be tested on a phone right away. It can be wrapped for iOS and Android later.
- 30 car models so far (the plan's launch target is 40).
- A day lasts 8 minutes of play, and skip-ahead jumps to the next thing that needs you.
- The plan allows cosmetics only. The test shop also has game-cash packs, because the owner wants purchases that help progress. Decide before real payments are connected.
- Not built yet: storage warehouse, weather, fleet deals, several locations at once, ads and real payments.

## Saves
Version 2 saves add the character, garage, orders, trophies and more. Version 1 saves are upgraded when opened (`tests/save-v1.txt` proves it).
