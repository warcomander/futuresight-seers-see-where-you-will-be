// RELICS_72_AND_ANCHORS_48: every relic pays for a different risk and every anchor rewrites one prophecy decision.
export const RELIC_EFFECTS_12 = [
  ["heat drains 18% faster", "drain"], ["prophecy locks 0.4s slower", "slowlock"],
  ["near-miss pays +40 coins", "nearpay"], ["sprint leaves no ghost", "ghostless"],
  ["cover shadow widens 12px", "shadow"], ["freeze lasts +1.5s", "freeze"],
  ["decoy future lasts +2s", "decoy"], ["rewind removes +15 heat", "rewind"],
  ["phase dash recharges 30% faster", "phase"], ["wait price rises to 72%", "waitprice"],
  ["footstep rings reach 40px farther", "steps"], ["oracle phase change delays 3s", "oracle"],
];
const RELIC_STEMS = ["Moonledger", "Yesterday Key", "Unspent Hour", "Echo Crown", "Tide Almanac",
  "Borrowed Dawn", "Silent Bell", "Second Shadow", "Amber Tomorrow", "Glass Meridian",
  "Night's Receipt", "Prophet's Tooth"];
const RELIC_ERA_TAGS = ["of the First Market", "of the Drowned Arcade", "of the Brass Observatory",
  "of the Paper Moon", "of the Clockwork Bazaar", "of the Last Eclipse"];
export const RELICS_72 = RELIC_STEMS.flatMap((stem, i) => RELIC_ERA_TAGS.map((tag, j) => {
  const effect = RELIC_EFFECTS_12[(i + j * 5) % 12];
  return { id: `relic-${i * 6 + j + 1}`, name: `${stem} ${tag}`, era: j,
    value: 420 + i * 65 + j * 140, effect: effect[0], effectKey: effect[1] };
}));
export const ANCHOR_KINDS_8 = [
  ["freeze", "Freeze Prophecy", "Q", "all prophecy cones stop sweeping for 4s"],
  ["falsify", "Falsify Ghost", "F", "plant a decoy future the seers lock onto instead of you"],
  ["rewind", "Rewind Heat", "R", "rewind the alarm 35 heat, once per heist"],
  ["phase", "Phase Cone", "SPACE", "dash through one prophecy cone without heat"],
  ["still", "Stillpoint Veil", "C", "stand perfectly still: prophecies cannot lock you for 3s"],
  ["split", "Split Tomorrow", "X", "two decoy ghosts split the next locks"],
  ["delay", "Delay the Lock", "V", "next prophecy lock is delayed 2.5s"],
  ["blind", "Eclipse Blink", "B", "every cone narrows to a lantern circle for 3s"],
];
const ANCHOR_TIERS = ["Copper", "Jade", "Silver", "Amber", "Obsidian", "Eclipse"];
export const ANCHORS_48 = ANCHOR_KINDS_8.flatMap(([key, name, hotkey, effect], i) =>
  ANCHOR_TIERS.map((tier, j) => ({ id: `anchor-${i * 6 + j + 1}`, key, hotkey,
    name: `${tier} ${name}`, tier: j, price: 90 + i * 25 + j * 70,
    power: 1 + j * 0.35, effect: `${effect} (x${(1 + j * 0.35).toFixed(2)} power)` })));
export function anchorByKey(key, tier = 0) {
  return ANCHORS_48.find(a => a.key === key && a.tier === tier) || ANCHORS_48.find(a => a.key === key);
}
export function relicForHeist(heistIndex) { return RELICS_72[(heistIndex * 7 + 3) % 72]; }
