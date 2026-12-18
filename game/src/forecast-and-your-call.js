// FORECAST_AND_YOUR_CALL: a 30-second prophecy-coverage forecast and a priced rush-or-wait decision at every relic.
import { angleGap } from "./seers-10-prophecy-cones.js";
// Coverage of the relic-to-exit route by prophecy cones over the next 30 seconds (30 one-second slots).
export function forecastCoverage30s(seers, routePoint, now = 0) {
  const slots = [];
  for (let s = 0; s < 30; s++) {
    let covered = false;
    for (const seer of seers) {
      // Project the patrol forward: ping-pong along its loop at its own speed.
      const total = seer.patrol.reduce((sum, p, i) => {
        const q = seer.patrol[(i + 1) % seer.patrol.length];
        return sum + Math.hypot(q.x - p.x, q.y - p.y);
      }, 0) || 1;
      let d = (now * seer.type.speed + s * seer.type.speed + seer.stepPhase * 40) % total;
      let pos = seer.patrol[0];
      for (let i = 0; i < seer.patrol.length; i++) {
        const p = seer.patrol[i], q = seer.patrol[(i + 1) % seer.patrol.length];
        const seg = Math.hypot(q.x - p.x, q.y - p.y);
        if (d <= seg) { pos = { x: p.x + (q.x - p.x) * (seg ? d / seg : 0), y: p.y + (q.y - p.y) * (seg ? d / seg : 0) }; break; }
        d -= seg;
      }
      const dist = Math.hypot(routePoint.x - pos.x, routePoint.y - pos.y);
      const aim = Math.atan2(routePoint.y - pos.y, routePoint.x - pos.x);
      // The cone sweeps toward its next lock: within reach and in the sweep
      // window of its lock cycle, the route is prophecy-covered that second.
      const sweepWindow = ((s + seer.stepPhase) % seer.type.lockEvery) < 2.1;
      if (dist < seer.type.cone * 1.12 && (angleGap(aim, seer.coneAngle) < 1.25 || sweepWindow)) covered = true;
    }
    slots.push(covered ? 1 : 0);
  }
  const pct = Math.round(slots.reduce((a, b) => a + b, 0) / 30 * 100);
  return { slots, pct, safestIn: slots.indexOf(0) };
}
// YOUR CALL: rush the relic at full price while prophecies re-lock on you, or wait one cycle for 65%.
export function pricedRelicOffer(relic, heat, waitPct = 0.65) {
  const rushDetect = Math.min(92, Math.round(38 + heat * 0.55));
  return { name: relic.name, rush: relic.value, rushDetect, rushSeconds: 3,
    wait: Math.round(relic.value * waitPct), waitDetect: Math.max(6, rushDetect - 34),
    waitSeconds: 9, waitPct: Math.round(waitPct * 100) };
}
export function eraMapDots(heistIndex) {
  return Array.from({ length: 30 }, (_, i) => ({ i, era: Math.floor(i / 5),
    state: i < heistIndex ? "done" : i === heistIndex ? "here" : "locked", oracle: i % 5 === 4 }));
}
