# Car Dealer Empire: redesign

A casual, text-driven dealership sim for phones, held upright. You read, decide and tap. A small 3D model of your business shows the result of every decision. No open world, walking, driving or idle clicking.

## The loop
Buy at auction, prepare with one tap, list, answer offers or haggle, take trade-ins, spend profit on upgrades and staff, move to a bigger property.

## Screens
| Tab | What it does |
| --- | --- |
| Home | 3D dealership, next objective, offers, cars, profit today, market news, story choices, journal, Next day |
| Auction | Live lots with a maximum bid, fixed-price cars, factory-new cars later |
| Inventory | Your cars; each opens a sheet with Prepare, Price, Style and More |
| Deals | Offers inbox and customers looking for a certain car |
| Business | Property, upgrades, staff, ads, market, money, goals, trophies, gift, show, garage, collection, skills, shop |

## Decisions
- **Web version kept.** The design file mentions Unity. This stays a web app for testing, as agreed, and can be wrapped for phones later.
- **Time.** A business day is 5 minutes, or tap Next day. The clock stops in negotiations, bidding and decisions.
- **Offers wait.** They are inbox cards that last for days. Closing a negotiation keeps it where it was.
- **Mistakes are survivable.** Selling a car with a problem nobody knew about earns no reputation, but loses none. Hiding a known problem costs money and reputation.
- **Shop.** Looks, plus one repeatable $3,000 Cash Boost (added on request, replacing the original "looks only" rule). No better odds or speed. Everything is free while `TEST` is true in `js/store.js`, and no payment system is connected.

## Migration from the open-world version
- Kept: rules engine, cars, characters, outfits, trophies, gifts, car shows, garage, orders, saves.
- Archived, not deleted: `archive/` holds the old world, interface and styles. Git tag `open-world-version` is the full old game.
- Old saves (versions 1 and 2) upgrade on load.

## Shop rules

- The shop sells looks. The only thing that touches money is the Cash Boost, $3,000, one a day.
- No random boxes, countdowns, energy or paid speed-ups. A pack is bought once and kept.
- Everything can be tried on the player's own lot before getting it.
- Most groups include something earned by playing: balloons (10 sales), stray cat (25), golden autumn (50), checker truck (3 orders), side stripe (25 jobs).
- Items live in `js/store.js`, the 3D models in `js/decor.js`, sale celebrations in `js/party.js`.
