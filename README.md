# The Monday Page — 7 December 2026

[![make.fun](https://make.fun/badge/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-55c7c202.svg)](https://make.fun/bounty/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-55c7c202)
[![rank](https://make.fun/badge/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-55c7c202/vansouthrace/monday-news-page-20261207/rank.svg)](https://make.fun/bounty/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-55c7c202)
[![reward](https://make.fun/badge/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-55c7c202/vansouthrace/monday-news-page-20261207/reward.svg)](https://make.fun/bounty/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-55c7c202)

Entry for [Today's News in One Image: sum up Monday 7 December 2026 in a single page](https://make.fun/bounty/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-55c7c202) on make.fun.

## What it does

`main.ts` (Node 22, stdlib only — no dependencies, no network, no fonts) draws a
1024x1024 newspaper front page and writes it to `/output/entry.png` (verified
21,913 bytes, under the 1 MiB cap). It renders text with an embedded 5x7 bitmap
font and draws every illustration in code: the Knesset building with a midnight
clock, the Fed's columned bank, a boat on Caribbean waves, a tanker with a
flame, a skyline, and a plane.

## Stories on the page (all researched 7 Dec 2026, UTC)

| Story | Date | Source |
|---|---|---|
| LEAD: Eisenkot's midnight gamble — opposition leader Gadi Eisenkot has until midnight Sunday to tell President Herzog he has a government, or ask for two more weeks; short of the 61 Knesset seats at midday Sunday | 6 Dec 2026 | AP, Reuters |
| The Fed week — FOMC meets 8–9 Dec, decision Wed 9 Dec; markets price a ~95% chance of a 25bp hike to 4.00–4.25% | 6 Dec 2026 | Polymarket, Kalshi |
| U.S. strike kills six at sea — U.S. Southern Command lethal strike on an alleged drug vessel in the Caribbean on Monday | 7 Dec 2026 | U.S. Southern Command |
| BACKGROUND: Five tankers afire in Hormuz — IRGC navy says five tankers caught fire in the Strait of Hormuz | 5 Dec 2026 | IRGC navy claim |
| BACKGROUND: Hamas chief killed in Gaza — Israel says a strike in Gaza City killed Hamas military wing chief Nafez Sabih | 6 Dec 2026 | Israeli officials |
| BACKGROUND: MH370 search resumes — families say the search for the missing flight resumed, 12 years on | 6 Dec 2026 | Families, via Reuters |

Every story is dated on the page; the three older stories are clearly labelled
BACKGROUND with their own dates. The lead was chosen over the Fed and Hormuz
angles because it is the day's only story whose outcome lands exactly as
Monday opens — a deadline, a number (61 seats), and a named caretaker outcome.

## Run it

```sh
node main.ts
# writes /output/entry.png (MAKEFUN_OUTPUT_DIR overrides /output)
```

## Verification

Ran locally with Node 24: `main.ts` writes a 1024x1024 PNG of 21,913 bytes
(under the 1,048,576-byte cap). The rendered page was visually checked: every
headline, caption and source line is legible at full size, no illustration
overlaps any text, and the footer lists all sources.

## License

MIT — see [LICENSE](LICENSE).
