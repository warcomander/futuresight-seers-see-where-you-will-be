# FUTURESIGHT

![make.fun bounty](https://make.fun/badge/best-stealth-game-20261216-1200.svg)
![rank](https://make.fun/badge/best-stealth-game-20261216-1200/warcomander/futuresight-seers-see-where-you-will-be/rank.svg)
![reward](https://make.fun/badge/best-stealth-game-20261216-1200/warcomander/futuresight-seers-see-where-you-will-be/reward.svg)

Entry for the [make.fun best stealth game bounty](https://make.fun/bounty/best-stealth-game-20261216-1200).

**Seers see where you will be in 3 seconds. Steal the present, stand
where the prophecy is wrong.**

A neon mythology market seen from above: you are a kitsune thief, and
ten kinds of seer — owl, sphinx, cyclops, crane, serpent, jackal, moth,
tortoise, raven, lion — lock a prophecy cone onto the ghost of where
you WILL stand in exactly 3 seconds. Keep running straight and the
prophecy is right: heat climbs. Feint, stop, or slip behind a market
stall and the ghost lands where you are not: NEAR MISS, heat drains.
Answer YOUR CALL at every relic — rush it at full price while every
seer re-locks on you, or wait one prophecy cycle for 65% — read the
30-second forecast of prophecy coverage over the exit route, and spend
anchors that freeze, falsify, rewind or phase the future itself.

- 30 heists, 6 eras, 5 multi-phase oracles
- 10 seer types, 72 relics, 48 anchors
- Prophecy cones occluded by cover, patrol intent NEXT/THEN
- Forecast bar, footstep rings, loot ledger, anchor shop, era map

## Play

Serve `game/` with any static server, or run `node serve.ts` and open
http://localhost:8080. No network requests, no build step.

Controls: WASD/arrows move, Shift sprint, click plant a decoy future,
1/2 answer YOUR CALL, Q freeze prophecy, F falsify ghost, R rewind
heat, Space phase cone, C stillpoint, X split tomorrow, V delay lock,
B eclipse blink, Enter next heist after escaping.

## Layout

- `game/src/futuresight-main.js` — game loop, HUD, YOUR CALL panel
- `game/src/seers-10-prophecy-cones.js` — predictPlayerIn3Seconds, cone occlusion
- `game/src/heists-30-eras-6-oracles-5.js` — depth data and layouts
- `game/src/relics-72-anchors-48.js` — relics and anchors
- `game/src/near-miss-alarm-recovery.js` — break the prophecy, drain heat
- `game/src/forecast-and-your-call.js` — 30s forecast, priced choice
- `game/src/neon-mythology-seer-art.js` — original canvas art
- `tests/logic-tests.mjs` — proves the title numbers and the prophecy rule

MIT licensed. Original idea, art and names.
