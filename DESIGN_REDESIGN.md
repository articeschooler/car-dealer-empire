# Car Dealer Empire: redesign

A casual, text-driven dealership sim for phones, held upright. You read, decide and tap. A small 3D model of your business shows the result of every decision. No open world, walking, driving or idle clicking.

## The loop
Buy at auction, prepare with one tap, list, answer offers or haggle, take trade-ins, spend profit on upgrades and staff, move to a bigger property.

## Screens
| Tab | What it does |
| --- | --- |
| Home | 3D dealership, next objective, offers, cars, profit today, market news, story choices, journal, Next day |
| Auction | Live lots with a maximum bid, fixed-price cars, brand-new cars from the Franchise Store up |
| Inventory | Your cars; each opens a sheet with Prepare, Price, Style and More |
| Deals | Offers inbox and customers looking for a certain car |
| Business | Property, upgrades, staff, ads, market, money, goals, trophies, gift, show, garage, collection, skills, shop |

## Decisions
- **Web version kept.** The design file mentions Unity. This stays a web app for testing, as agreed, and can be wrapped for phones later.
- **Time.** A business day is 5 minutes, or tap Next day. The clock stops in negotiations, bidding and decisions.
- **Offers wait.** They are inbox cards that last for days. Closing a negotiation keeps it where it was.
- **Selling a bad car hurts.** Nearly half of all used cars hide a problem. Selling one, unchecked or hidden on purpose, costs 25 reputation (10 while still on the driveway) and the repair. A known problem that the buyer is told about only lowers the price. A mechanic check costs $150; mechanics on staff check every car for free, and salespeople refuse unchecked cars.
- **Checking pays at the auction.** Rivals bid as if a car were clean. If a check finds a problem, they lower their limits by what it is worth plus 15%; private sellers come down too.
- **Reputation counts at the table.** From worst to best it moves a buyer's limit by about 8%, and changes their patience, how fast they give in, and the odds on a final price. A brand-new dealer is unknown, not disliked.
- **Shop.** Looks, plus one repeatable $3,000 Cash Boost (added on request, replacing the original "looks only" rule). No better odds or speed. Everything is free while `TEST` is true in `js/store.js`, and no payment system is connected.

## Migration from the open-world version
- Kept: rules engine, cars, characters, outfits, trophies, gifts, car shows, garage, orders, saves.
- Archived, not deleted: `archive/` holds the old world, interface and styles. Git tag `open-world-version` is the full old game.
- Old saves (versions 1 and 2) upgrade on load.

- **The first property comes quickly.** The Roadside Lot costs $10,000 and needs 6 sales and 10 reputation: about half an hour for a normal player. Later properties are unchanged.
- **Salespeople respect the player's price.** They ask for the floor or the sticker, whichever is lower, before letting a buyer go. The staff page says what they are doing and what each has sold.
- **Feedback.** Messages go to the `feedback` table on the save server. They hold no address, name or player code, and the site cannot read them back.

## Shop rules

- The shop sells looks and Dealer Insight ($2.99, bought once): smart sorting of the auction (best profit, best return, in demand) and the inventory (profit, days, offers). It reorders lists and changes no prices or odds. Basic filters and each lot's "Good up to" price stay free. The only thing that touches money is the Cash Boost, $3,000, one a day.
- No random boxes, countdowns, energy or paid speed-ups. A pack is bought once and kept.
- Everything can be tried on the player's own lot before getting it.
- Most groups include something earned by playing: balloons (10 sales), stray cat (25), golden autumn (50), checker truck (3 orders), side stripe (25 jobs).
- Items live in `js/store.js`, the 3D models in `js/decor.js`, sale celebrations in `js/party.js`.

## Franchise Store

- Property level 5, between the Regional Showroom and the Luxury Showroom: $650,000, 190 sales, 65 reputation. Saves from before it existed keep the building they had.
- Sign with a car maker (`BRANDS` in `js/engine.js`), then order its new cars at invoice. Each brand has four or five models; the cheapest costs 93% of the factory sticker and the most expensive 88%, so pricier cars leave more room for profit. One brand here, two at Luxury, three at the Campus.
- Time away: one real hour is one business day, up to eight, if there is a salesperson. It can never lose money: rent and wages are only charged up to what the team earns while away, cars never sell below cost, a franchise week without Bronze waits with two days left, and a dealer challenge is on hold. Standing orders still buy stock.
- Goals run for a week (seven days). Each brand sets a Bronze goal; Silver is 1.6 times that and Gold 2.3 times. The model of the week counts double. The three levels pay 1%, 2.5% and 6% of every sticker sold, times up to 1.4 for stars. Silver and Gold add a star. The next goal follows the player: after Gold or Silver it is set so that matching last week earns about Silver; it holds after Bronze and eases a little after a miss. Missing Bronze three weeks in a row ends the contract, never the store.
- Reaching Gold takes another 5% off that brand's invoices for 7 days, starting right away.
- New-car shoppers open lower and their limit moves during the talk. Test drive is a gamble, showing the invoice is the steady choice.
- Wholesale and branches do not count toward a target.
- Extras after a deal (warranty, paint protection, mats) work from the Independent Dealer up: one try, better odds with a happy buyer.

## Mystery cars, challenges, sale days, streaks

- Mystery car: one a day after two sales, bought with game cash only. Shape plus three clues that are always true. The odds are shown on the page (about 6 in 10 worth more than they cost); `tests/engine.test.mjs` checks them.
- Dealer challenge: a rival dares the player to a five-day contest (cars, profit, or trucks and SUVs). Their pace follows the player's last seven days. Free to enter, or bet game cash.
- Sale day: once every seven days from the Roadside Lot up. A cookout, bounce house or band brings a crowd for one full day and stands on the lot.
- Hot streak: deals closed by hand at a profit. At 3, 5 and 8 in a row offers rise 1, 2 and 3%; every fifth pays a bonus. A walkout or a loss ends it, and it drops 40% each night.
- Test tools: $100,000 and the property unlock show only on the maker's own previews (`TOOLS` in `js/store.js`), never on the live site or in an app. `buy()` refuses the cash anywhere else.

## Seven properties, seven places

`js/lots.js` holds the layout, ground, buildings and surroundings of each property: a family driveway, a gravel lot with a wooden office and an old pump, a brick shop on Main Street with angled parking, a glass drum with tree-lined rows, a sawtooth factory outlet with one portal per brand, a navy and gold palace with a fountain and marble pads, and a city campus with a twisting tower and a glass stack of cars. Upgrades are built in the style of the property they stand on (`STYLE`), and windows light up at night.

## The ending and starting over

- At the Empire Campus the goal becomes "Become a legend": cars sold in this story, net worth, and one Gold week (`legendNeeds`).
- The player can stay, or start a new story in another town. `startOver` builds the new game from a copy, so the old one is never half-changed.
- Each gold star (up to 10 count) makes buyers pay 3% more and properties 30% to 60% cheaper, with fewer sales needed. The player also picks one of seven bonuses, each up to three times.
- Level, skills, trophies, collection, outfits and shop items come along, plus one car. Cash, cars, staff, upgrades and brands stay behind.
- Each town has its own scenery and two kinds of car worth 6% more. A golden gate over the way in shows the stars.
- Simulated average player: about 22 hours to the first ending, then 15 to 18 for each new story (`RUNS=3 npm run balance`).

## Only for legends

Everything here needs at least one gold star (`legendMorning` in `js/engine.js`). A first story never shows any of it, apart from a teaser on the legend page and an "unknown number" on the Franchise page.

- Crown on the player's picture, and a gold tag with the star count by their name on the profile and town ranking.
- Skip the driveway: from star 2 a new story starts at the Roadside Lot, from star 4 at the Independent Dealer (`startTier`, `HEAD`).
- Best salesperson: the highest-level one comes along as `legacy.pal`, fully trained. They join at the Roadside Lot, earn a normal wage and take no staff spot. Letting them go lasts until the next story.
- Legend auction: once a week, for one day. Two rare cars (`RARES`, worth 30 to 70% more) sized to the player's property and cash, plus the town's legend car until it is won. If that morning passes while the player is away, it waits.
- Seven legend cars (`LEGENDCARS`), one per town. No parking needed, never for sale, kept through every story, and 2% more shoppers each. They stay out of every ordinary pool (`min` 99) and out of the "every model" trophy.
- Celebrities: eight invented people. One calls every few days with three wishes and six days to fill them. They pay 28 to 42% over value up to a ceiling for the property, give 3 extra reputation and bring 40% more shoppers the next day. In tests a car that could fit turned up in time for about 9 in 10 requests.
- Auric, the secret brand: four models, from the Luxury Showroom up, $400,000 to join, outside the brand limit.
- Simulated average player: the second to fifth stories take about 20, 19, 18 and 18 hours, against 20 and 19 for the second and third before these extras.

## A tougher middle

From the Independent Dealer up (`TOUGH` in `js/engine.js`): about 60% of auction lots are hot, with rivals who bid closer to real value; rent and wages rise with every property; buyers pay less and lose patience sooner over a rough or overpriced car; and salespeople settle low until they are trained. The first two properties are unchanged. While the player is away the team sells at the easier rate, and rent and wages take at most a third of what it earns.

Simulated average player, Independent Dealer to Franchise Store: 5.4 hours before, 6.9 after. Daily profit there is about 22 to 27% lower.

## The iPhone app

`ios/` is a small native app with the whole game inside it, so it opens with no connection and follows Apple's rule against downloading code. That means a game update reaches iPhones only through a new build and Apple's review; the website and Android update by themselves.

- `GameFiles.swift` serves the bundled files as `cde://game/`. `copy-game.sh` copies them in at build time.
- `native.js` tells the game it is in the app (`Shop.APP`), keeps a second copy of the save outside web storage, and connects vibration, sharing, copying and the status bar color.
- Online saves use the same server. `worker/index.js` lets in the app's own origin and no other.
- In the app there are no crossed-out prices, no test tools, and dealer challenges are for the prize only: Apple counts betting play money as simulated gambling, which raises the age rating.
- `.github/workflows/ios.yml` builds it, runs `ios/try.py` on simulated iPhones and takes the store pictures. Started by hand with "upload", it also sends the app to App Store Connect. The four secrets it needs live only in GitHub's settings.
