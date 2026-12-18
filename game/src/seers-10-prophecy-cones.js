// SEERS_10_PROPHECY_CONES: predictPlayerIn3Seconds locks a ghost where you WILL be; break the prophecy and the cone is wrong.
export const SEER_TYPES_10 = [
  { key: "owl", name: "Owl Seer", cone: 265, halfAngle: 0.42, speed: 52, lockEvery: 3.0, color: "#8d6e63", robe: "#5d4037", trait: "wide patient cone" },
  { key: "sphinx", name: "Sphinx Seer", cone: 300, halfAngle: 0.34, speed: 38, lockEvery: 3.2, color: "#d9a441", robe: "#8a5a1e", trait: "long riddle cone" },
  { key: "cyclops", name: "Cyclops Seer", cone: 340, halfAngle: 0.26, speed: 44, lockEvery: 2.8, color: "#7fb069", robe: "#386641", trait: "one very long cone" },
  { key: "crane", name: "Crane Seer", cone: 240, halfAngle: 0.5, speed: 66, lockEvery: 2.7, color: "#e8e8e8", robe: "#457b9d", trait: "fast sweeping cone" },
  { key: "serpent", name: "Serpent Seer", cone: 255, halfAngle: 0.46, speed: 58, lockEvery: 2.6, color: "#43aa8b", robe: "#1b4332", trait: "locks ghosts early" },
  { key: "jackal", name: "Jackal Seer", cone: 285, halfAngle: 0.38, speed: 62, lockEvery: 2.9, color: "#3a3a4a", robe: "#22223b", trait: "hunts sprinters" },
  { key: "moth", name: "Moth Seer", cone: 220, halfAngle: 0.58, speed: 48, lockEvery: 3.1, color: "#cdb4db", robe: "#6d597a", trait: "huge soft cone" },
  { key: "tortoise", name: "Tortoise Seer", cone: 230, halfAngle: 0.44, speed: 30, lockEvery: 3.4, color: "#6a994e", robe: "#386641", trait: "slow, never wrong twice" },
  { key: "raven", name: "Raven Seer", cone: 295, halfAngle: 0.36, speed: 70, lockEvery: 2.5, color: "#2b2d42", robe: "#14141f", trait: "fastest re-lock" },
  { key: "lion", name: "Lion Seer", cone: 275, halfAngle: 0.4, speed: 50, lockEvery: 3.0, color: "#e0a458", robe: "#9c6644", trait: "roars: heat spikes" },
];
// The prophecy itself: where the thief will stand in exactly 3 seconds if nothing changes.
export function predictPlayerIn3Seconds(player, slide = 1) {
  const vx = player.vx || 0, vy = player.vy || 0;
  const speed = Math.hypot(vx, vy);
  if (speed < 8) { // standing still: seers guess you keep facing your last run
    const f = player.facing || { x: 1, y: 0 };
    return { x: player.x + f.x * 150, y: player.y + f.y * 150, guessed: true };
  }
  return { x: player.x + vx * 3 * slide, y: player.y + vy * 3 * slide, guessed: false };
}
export function angleTo(a, b) { return Math.atan2(b.y - a.y, b.x - a.x); }
export function angleGap(a, b) { let d = a - b; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return Math.abs(d); }
// Is a point inside the prophecy cone (before cover occlusion)?
export function insideProphecyCone(seer, point, coneLen, halfAngle) {
  const dx = point.x - seer.x, dy = point.y - seer.y, dist = Math.hypot(dx, dy);
  if (dist > coneLen || dist < 26) return dist <= 26;
  return angleGap(Math.atan2(dy, dx), seer.coneAngle) <= halfAngle;
}
function segmentHitsRect(x1, y1, x2, y2, r) {
  for (let t = 0.08; t < 0.96; t += 0.06) {
    const x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t;
    if (x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.h) return true;
  }
  return false;
}
// occludeConeByCover: market stalls cut hard shadows out of every prophecy cone.
export function occludeConeByCover(seer, point, cover) {
  return cover.some(r => segmentHitsRect(seer.x, seer.y, point.x, point.y, r));
}
export function prophecySeesPlayer(seer, player, cover, coneLen, halfAngle) {
  return insideProphecyCone(seer, player, coneLen, halfAngle) && !occludeConeByCover(seer, player, cover);
}
// Patrol intent the player can learn: where this seer walks NEXT, then THEN.
export function patrolIntent(seer) {
  const n = seer.patrol.length;
  return { next: seer.patrol[seer.wp % n], then: seer.patrol[(seer.wp + 1) % n] };
}
export function makeSeer(typeIndex, patrol, phase = 0) {
  const type = SEER_TYPES_10[typeIndex % 10];
  const start = patrol[0];
  return { type, x: start.x, y: start.y, patrol, wp: 1, wait: phase, coneAngle: 0,
    ghost: { x: start.x + 160, y: start.y }, lockTimer: 0.6 + phase, locked: false,
    prophecyAge: 0, nearMissCooldown: 0, stepPhase: phase * 7 };
}
