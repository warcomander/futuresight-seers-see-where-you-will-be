// HEISTS_30_ERAS_6_ORACLES_5: six eras of five prophecy heists, each era repainting the market and rewriting one rule.
export const ERAS_6 = [
  { name: "First Market", rule: "prophecies lock every 3.0s", lockEvery: 3.0, coneScale: 1.0,
    sky: "#2b1b4d", floor: "#f2d8a7", floorAlt: "#eac98f", accent: "#ff9f43", cover: "#8a5a33", awning: "#e4572e" },
  { name: "Drowned Arcade", rule: "ghost slides 20% farther", lockEvery: 2.9, coneScale: 1.05,
    sky: "#0d2b45", floor: "#bfe3dd", floorAlt: "#a8d4cf", accent: "#2ec4b6", cover: "#3d6e7e", awning: "#118ab2" },
  { name: "Brass Observatory", rule: "seers re-lock 0.3s faster", lockEvery: 2.7, coneScale: 1.0,
    sky: "#33241a", floor: "#f0dfba", floorAlt: "#e2cd9c", accent: "#ffb703", cover: "#7a5c2e", awning: "#bc6c25" },
  { name: "Paper Moon", rule: "cones are narrow but very long", lockEvery: 3.0, coneScale: 1.18,
    sky: "#3a2a5e", floor: "#f6ead2", floorAlt: "#ecd9b8", accent: "#ef476f", cover: "#6d597a", awning: "#b56576" },
  { name: "Clockwork Bazaar", rule: "patrols tick, then pause", lockEvery: 2.8, coneScale: 1.08,
    sky: "#1f2a44", floor: "#d9e6c3", floorAlt: "#c6d8ab", accent: "#06d6a0", cover: "#556b2f", awning: "#2a9d8f" },
  { name: "Last Eclipse", rule: "oracle cones widen each phase", lockEvery: 2.6, coneScale: 1.12,
    sky: "#1a1033", floor: "#e8d5f2", floorAlt: "#d9bfe8", accent: "#ffd166", cover: "#4a3566", awning: "#7b2cbf" },
];
export const ORACLES_5 = [
  { name: "ORACLE VESPER, THE OWL WHO READ TOMORROW", seer: "owl", phases: ["reads your sprint", "reads your stop", "reads your feint"] },
  { name: "ORACLE KHEM, SPHINX OF THE UNWRITTEN HOUR", seer: "sphinx", phases: ["asks where you run", "asks where you hide", "answers with two cones"] },
  { name: "ORACLE MONO, THE ONE-EYED CLOCK", seer: "cyclops", phases: ["one long cone", "cone splits in two", "cone sweeps the exit"] },
  { name: "ORACLE SERPENT OF SEVEN FUTURES", seer: "serpent", phases: ["coils around cover", "strikes at ghosts", "seven decoy locks"] },
  { name: "ORACLE ECLIPSE, WHO SAW THE END FIRST", seer: "raven", phases: ["eclipse narrows light", "prophecies lock twice", "the final wrong prophecy"] },
];
function seeded(seed) { let s = seed * 2654435761 % 4294967296; return () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; }; }
// Deterministic layout per heist: cover stalls, patrol loops, relic + exit placed so routes cross prophecy lanes.
export function buildHeistLayout(index) {
  const era = Math.floor(index / 5), slot = index % 5, rnd = seeded(index + 11);
  const oracle = slot === 4 ? ORACLES_5[[0, 1, 2, 3, 3, 4][era]] : null; // finale is Eclipse
  const cover = [];
  const cells = [];
  for (const cy of [196, 326, 456, 562]) for (const cx of [150, 338, 516]) cells.push({ cx, cy });
  for (let i = cells.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [cells[i], cells[j]] = [cells[j], cells[i]]; }
  for (let i = 0; i < 7 + slot; i++) {
    const w = 108 + Math.floor(rnd() * 44), h = 56 + Math.floor(rnd() * 22);
    cover.push({ x: cells[i].cx + Math.floor(rnd() * 26), y: cells[i].cy + Math.floor(rnd() * 18), w, h,
      kind: ["stall", "crates", "shrine", "cart"][i % 4] });
  }
  cover.sort((a, b) => a.y - b.y);
  const seerCount = 3 + Math.min(3, slot) + (oracle ? 1 : 0);
  const patrols = [];
  for (let i = 0; i < seerCount; i++) {
    const y = 178 + (i % 4) * 118 + Math.floor(rnd() * 22);
    const x0 = 200 + Math.floor(rnd() * 120), x1 = 600 + Math.floor(rnd() * 150);
    patrols.push(i % 2 ? [{ x: x1, y }, { x: x1, y: y + 96 }, { x: x0, y: y + 96 }, { x: x0, y }]
                       : [{ x: x0, y }, { x: x1, y }, { x: x1, y: y + 84 }, { x: x0, y: y + 84 }]);
  }
  return { index, era, slot, oracle, cover, patrols,
    start: { x: 92, y: 610 }, relic: { x: 700 + slot * 22, y: 168 + (slot % 3) * 46 },
    exit: { x: 812, y: 596 }, seed: index + 11 };
}
export const HEISTS_30 = Array.from({ length: 30 }, (_, i) => {
  const era = ERAS_6[Math.floor(i / 5)];
  return { index: i, era: Math.floor(i / 5), slot: i % 5,
    name: `${era.name} ${["Dawn", "Noon", "Dusk", "Midnight", "Oracle"][i % 5]} Heist`,
    oracle: i % 5 === 4 ? ORACLES_5[[0, 1, 2, 3, 3, 4][Math.floor(i / 5)]].name : null };
});
