# Implementation checklist

"Tested" means checked by automated rules tests or by a script pressing the real buttons in desktop Chrome at phone sizes. Nothing has been tested on a physical phone yet.

| Feature | State |
| --- | --- |
| Rules, money ledger, saves, old save upgrades, backup save | Built, tested |
| Guided first car and first sale | Built, tested |
| Auctions with maximum bid, fixed price | Built, tested |
| Factory-new cars | Built, rules tested |
| Preparation, pricing, honest disclosure | Built, tested |
| Offers inbox, haggling, trade-ins, customer orders | Built, tested |
| Six properties and 33 upgrades shown in 3D | Built, tested |
| Before and after preview of upgrades | Built, tested |
| Staff, pause, price floor, offline work up to 8 hours | Built, tested |
| Goals, trophies, gift, shows, garage, collection, story events | Built, tested by random tapping |
| Text size, less motion, sound, vibration, 3D quality settings | Built; layout tested, sound and vibration not checked by ear or hand |
| Phone, tablet and sideways layouts | Built, tested at six sizes |
| Performance on real phones | Not tested |
| Running several locations at once | Not built |
| Real payments, purchase restore through a store | Not built (mock only) |
| App Store and Google Play builds | Not built |
| Online saves with a player code | Built, tested on Cloudflare's local server with two simulated phones; not yet live |
| Picks up new versions by itself | Built, tested the same way |

Checks: `npm test` (30 rule tests, 5 save server tests), `npm run balance` (simulated careers), `tests/ui.py` (real buttons; needs Python Playwright and a local server on port 8123).
