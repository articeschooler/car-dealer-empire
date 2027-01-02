# Implementation checklist

"Tested" means checked by automated rules tests or by a script pressing the real buttons in desktop Chrome at phone sizes. Nothing has been tested on a physical phone yet.

| Feature | State |
| --- | --- |
| Rules, money ledger, saves, old save upgrades, backup save | Built, tested |
| Guided first car and first sale | Built, tested |
| Auctions with maximum bid, fixed price | Built, tested |
| Seven different dealerships (`js/lots.js`), lit windows at night | Built, tested; not tried on a real phone |
| The ending, gold stars, bonuses and towns | Built, tested; pacing only simulated |
| 42 car models, each with its own body, face, wheels and extras (`js/cars.js`) | Built, tested; not tried on a real phone |
| Gold week: 5% off a brand's invoices for 7 days | Built, tested |
| Franchise Store: brands, new cars at invoice, weekly Bronze, Silver and Gold goals, standing orders | Built, tested; not tried on a real phone |
| New-car haggling (swings, test drive, invoice) and extras after a deal | Built, tested |
| Mystery cars, dealer challenges, sale days, hot streaks | Built, tested; not tried on a real phone |
| Test tools: $100,000 and property unlock | Built, tested; must be gone before launch (set `TEST` to false) |
| Preparation, pricing, honest disclosure | Built, tested |
| Offers inbox, haggling, trade-ins, customer orders | Built, tested |
| Six properties and 33 upgrades shown in 3D | Built, tested |
| Before and after preview of upgrades | Built, tested |
| Staff, pause, price floor, offline work up to 8 hours | Built, tested |
| Goals, trophies, gift, shows, garage, collection, story events | Built, tested by random tapping |
| Buyer personalities, hold firm, final price, buyers who return | Built, tested |
| Cars with stories, four-stage restorations, named rivals at auctions | Built, tested |
| Dark mode with a night lot | Built, tested in a simulated phone |
| Sign-in with Apple or Google | Not built (needs the owner's developer accounts) |
| Text size, less motion, sound, vibration, 3D quality settings | Built; layout tested, sound and vibration not checked by ear or hand |
| Phone, tablet and sideways layouts | Built, tested at six sizes |
| Home Screen layout on newer iPhones | Fixed in a simulated screen, waiting for a check on a real phone |
| Performance on real phones | Not measured |
| Branches in five towns, sending cars to them | Built, tested |
| Price advice for slow cars, buttons for many cars at once, town ranking, 48 story events | Built, tested |
| Legend stories: crown, head start, loyal salesperson, legend auction, 7 legend cars, celebrities, secret brand | Built, tested in a simulated phone |
| Shop with try-on: pets, scenery, sale celebrations, trucks, colors, stripes, outfits; one item to earn in most groups | Built, tested |
| Cash Boost limited to one a day | Built, tested |
| Photo of the lot to share or save | Built; saving tested, the phone share menu not checked on a real phone |
| Offline play, Back button, privacy page, delete online save | Built, tested in a simulated phone |
| Real payments, purchase restore through a store | Not built (mock only) |
| Google Play build | Builds on GitHub; not signed or tried on a phone yet |
| App Store build | Not built |
| Online saves with a player code | Built, tested on Cloudflare's local server with two simulated phones, live |
| Picks up new versions by itself | Built, tested the same way |

Checks: `npm test` (rules, shop, save server, Android files), `npm run balance` (simulated careers), `tests/ui.py` (real buttons; needs Python Playwright and a local server on port 8123).
