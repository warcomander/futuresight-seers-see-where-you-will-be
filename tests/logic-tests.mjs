// Proves the title numbers and the one rule: seers lock where you WILL be
// in 3 seconds; feint/stop/cover makes the prophecy wrong and drains heat.
import assert from "node:assert";
import { SEER_TYPES_10, predictPlayerIn3Seconds, prophecySeesPlayer, occludeConeByCover, makeSeer }
  from "../game/src/seers-10-prophecy-cones.js";
import { HEISTS_30, ERAS_6, ORACLES_5, buildHeistLayout } from "../game/src/heists-30-eras-6-oracles-5.js";
import { RELICS_72, ANCHORS_48 } from "../game/src/relics-72-anchors-48.js";
import { heatRate, isNearMiss, breakProphecyToDrainHeat } from "../game/src/near-miss-alarm-recovery.js";
import { forecastCoverage30s, pricedRelicOffer } from "../game/src/forecast-and-your-call.js";

assert.equal(HEISTS_30.length, 30); assert.equal(SEER_TYPES_10.length, 10);
assert.equal(RELICS_72.length, 72); assert.equal(ANCHORS_48.length, 48);
assert.equal(ERAS_6.length, 6); assert.equal(ORACLES_5.length, 5);
assert.equal(new Set(RELICS_72.map(r => r.name)).size, 72, "relic names unique");
assert.equal(new Set(ANCHORS_48.map(a => a.name)).size, 48, "anchor names unique");
assert.ok(ANCHORS_48.every(a => a.price > 0 && a.effect.length > 10), "anchors priced with effects");
for (let i = 0; i < 30; i++) { const l = buildHeistLayout(i);
  assert.ok(l.cover.length >= 7 && l.patrols.length >= 3, `heist ${i} layout`); }
assert.equal(buildHeistLayout(29).oracle.name, ORACLES_5[4].name);

const runner = { x: 300, y: 400, vx: 100, vy: 0, facing: { x: 1, y: 0 } };
const ghost = predictPlayerIn3Seconds(runner);
assert.equal(ghost.x, 600); assert.equal(ghost.y, 400); // exactly +3 seconds
const stopped = predictPlayerIn3Seconds({ x: 300, y: 400, vx: 0, vy: 0, facing: { x: 1, y: 0 } });
assert.ok(stopped.guessed && stopped.x > 300, "stopped thief: seers only guess");

const seer = makeSeer(0, [{ x: 600, y: 200 }, { x: 700, y: 200 }]);
seer.ghost = ghost; seer.coneAngle = Math.atan2(ghost.y - seer.y, ghost.x - seer.x); seer.locked = true;
assert.ok(prophecySeesPlayer(seer, { x: 600, y: 400 }, [], 400, 0.42), "straight runner is seen");
assert.ok(!prophecySeesPlayer(seer, { x: 300, y: 400 }, [], 400, 0.42), "feinted thief is not where prophecy said");
const stall = [{ x: 560, y: 300, w: 90, h: 70 }];
assert.ok(occludeConeByCover(seer, { x: 600, y: 400 }, stall), "cover occludes cone");
assert.ok(isNearMiss(seer, { x: 540, y: 330 }, false), "ghost close but wrong = near miss");

assert.ok(heatRate({ seen: true }) > 30, "true prophecy fills heat");
assert.ok(heatRate({ seen: false, behindCover: true }) < -20, "cover drains fast");
assert.ok(heatRate({ seen: false, prophecyWrong: true }) < 0, "wrong prophecy drains");
const st = { heat: 80, seen: false, behindCover: true, prophecyWrong: true };
breakProphecyToDrainHeat(st, 1); assert.ok(st.heat < 60, "recovery works");

const fc = forecastCoverage30s([seer], { x: 812, y: 596 }, 0);
assert.equal(fc.slots.length, 30); assert.ok(fc.pct >= 0 && fc.pct <= 100);
const offer = pricedRelicOffer(RELICS_72[0], 50);
assert.equal(offer.rush, RELICS_72[0].value);
assert.equal(offer.wait, Math.round(RELICS_72[0].value * 0.65));
assert.ok(offer.rushDetect > offer.waitDetect, "rush is riskier than wait");
console.log("LOGIC TESTS PASS: 30 heists, 10 seers, 72 relics, 48 anchors, 6 eras, 5 oracles; +3s prophecy proven");
