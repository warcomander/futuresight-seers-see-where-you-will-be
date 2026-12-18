// FUTURESIGHT_MAIN: seers see where you will be in 3 seconds — steal the present, stand where the prophecy is wrong.
import { SEER_TYPES_10, predictPlayerIn3Seconds, prophecySeesPlayer, occludeConeByCover,
  patrolIntent, makeSeer, angleTo, angleGap } from "./seers-10-prophecy-cones.js";
import { ERAS_6, ORACLES_5, HEISTS_30, buildHeistLayout } from "./heists-30-eras-6-oracles-5.js";
import { RELICS_72, ANCHORS_48, anchorByKey, relicForHeist } from "./relics-72-anchors-48.js";
import { breakProphecyToDrainHeat, isNearMiss, alarmVerdict, recoveryHint } from "./near-miss-alarm-recovery.js";
import { forecastCoverage30s, pricedRelicOffer, eraMapDots } from "./forecast-and-your-call.js";
import { FIELD, drawMarketBackdrop, drawCoverStall, drawProphecyCone, drawGhostFuture,
  drawKitsuneThief, drawMythicSeer, drawExitArch, drawRelicPedestal } from "./neon-mythology-seer-art.js";

const canvas = document.getElementById("game"), ctx = canvas.getContext("2d");
const keys = new Set(); let mouse = { x: 0, y: 0 };
const S = { heist: 6, coins: 850, banked: 0, ledger: [], mode: "play", t: 0, heat: 0,
  banner: "", bannerT: 0, caught: 0, nearMisses: 0, oraclePhase: 0,
  anchors: { freeze: 2, falsify: 2, rewind: 1, phase: 3, still: 1, split: 1, delay: 1, blind: 1 },
  fx: { freeze: 0, blind: 0, still: 0, phase: 0, decoy: null, decoyT: 0 } };
let layout, seers = [], player, relic, offer = null, carrying = 0, relicTaken = false;

function loadHeist(index, keepHeat = false) {
  S.heist = ((index % 30) + 30) % 30; layout = buildHeistLayout(S.heist);
  relic = relicForHeist(S.heist); offer = null; carrying = 0; relicTaken = false;
  if (!keepHeat) S.heat = 0; S.oraclePhase = 0; S.mode = "play";
  player = { x: layout.start.x, y: layout.start.y, vx: 0, vy: 0, facing: { x: 1, y: 0 }, sprinting: false };
  const eraSeers = [0, 3, 1, 4, 2, 5, 6, 7, 8, 9];
  seers = layout.patrols.map((patrol, i) => {
    const typeIdx = layout.oracle && i === 0
      ? SEER_TYPES_10.findIndex(s => s.key === layout.oracle.seer)
      : eraSeers[(S.heist + i * 3) % 10];
    const seer = makeSeer(typeIdx, patrol, i * 0.7);
    seer.ghost = predictPlayerIn3Seconds({ ...player, vx: 150, vy: -40 });
    seer.coneAngle = angleTo(seer, seer.ghost); seer.locked = true;
    return seer;
  });
  banner(layout.oracle ? layout.oracle.name : `${HEISTS_30[S.heist].name} — steal the relic, reach EXIT`);
}
function banner(text, secs = 3.2) { S.banner = text; S.bannerT = secs; }
function era() { return ERAS_6[layout.era]; }
function coneLen(seer) { return S.fx.blind > 0 ? 95 : seer.type.cone * era().coneScale * (1 + S.oraclePhase * 0.08); }
function halfAngle(seer) { return seer.type.halfAngle * (1 + S.oraclePhase * 0.12); }
function seenBy() {
  if (S.fx.phase > 0 || S.fx.still > 0) return null;
  return seers.find(s => prophecySeesPlayer(s, player, layout.cover, coneLen(s), halfAngle(s))) || null;
}
function behindCover() {
  const near = seers.some(s => occludeConeByCover(s, player, layout.cover));
  const close = layout.cover.some(r => player.x > r.x - 34 && player.x < r.x + r.w + 34 &&
    player.y > r.y - 34 && player.y < r.y + r.h + 34);
  return near && close;
}
function lockProphecy(seer) {
  const slide = layout.era === 1 ? 1.2 : 1;
  seer.ghost = (S.fx.decoy && S.fx.decoyT > 0)
    ? { x: S.fx.decoy.x, y: S.fx.decoy.y, decoy: true }
    : predictPlayerIn3Seconds(player, slide);
  seer.ghost.x = Math.max(FIELD.x + 24, Math.min(FIELD.x + FIELD.w - 24, seer.ghost.x));
  seer.ghost.y = Math.max(FIELD.y + 24, Math.min(FIELD.y + FIELD.h - 24, seer.ghost.y));
  seer.locked = true; seer.prophecyAge = 0;
  seer.lockTimer = Math.max(2.2, seer.type.lockEvery + (era().lockEvery - 3));
}
function useAnchor(key) {
  if (S.mode !== "play" || !S.anchors[key]) { if (!S.anchors[key]) banner(`No ${anchorByKey(key).name} left — buy anchors between heists`); return; }
  S.anchors[key]--;
  if (key === "freeze") { S.fx.freeze = 4; banner("FREEZE PROPHECY — every cone stops sweeping 4s"); }
  if (key === "falsify") { S.fx.decoy = { x: mouse.x || player.x + 220, y: mouse.y || player.y - 120 }; S.fx.decoyT = 5;
    seers.forEach(lockProphecy); banner("FALSIFY GHOST — seers now hunt a decoy future"); }
  if (key === "rewind") { S.heat = Math.max(0, S.heat - 35); banner("REWIND HEAT — alarm rewound 35"); }
  if (key === "phase") { S.fx.phase = 0.65; banner("PHASE CONE — dash through the prophecy"); }
  if (key === "still") { S.fx.still = 3; banner("STILLPOINT VEIL — prophecies cannot lock you 3s"); }
  if (key === "split") { S.fx.decoy = { x: player.x + 260, y: player.y - 160 }; S.fx.decoyT = 6;
    seers.forEach(lockProphecy); banner("SPLIT TOMORROW — two futures, both wrong"); }
  if (key === "delay") { seers.forEach(s => s.lockTimer += 2.5); banner("DELAY THE LOCK — next prophecies 2.5s late"); }
  if (key === "blind") { S.fx.blind = 3; banner("ECLIPSE BLINK — cones shrink to lantern circles"); }
}
function answerCall(rush) {
  const o = pricedRelicOffer(relic, S.heat);
  carrying = rush ? o.rush : o.wait; relicTaken = true; offer = null; S.mode = "play";
  if (rush) { S.heat = Math.min(96, S.heat + 18); seers.forEach(lockProphecy);
    banner(`RUSHED! ${relic.name} for ${o.rush} coins — every seer just re-locked on you`); }
  else { S.heat = Math.max(0, S.heat - 20); S.fx.freeze = Math.max(S.fx.freeze, 3);
    banner(`WAITED one prophecy cycle — ${o.wait} coins, cones frozen, run for EXIT`); }
}
function finishHeist() {
  S.banked += carrying; S.coins += carrying;
  S.ledger.unshift(`${relic.name}: +${carrying}`);
  banner(`ESCAPED UNSEEN! +${carrying} coins banked`, 4);
  carrying = 0; S.mode = "shop";
}
function update(dt) {
  S.t += dt; if (S.bannerT > 0) S.bannerT -= dt;
  for (const k of ["freeze", "blind", "still", "phase", "decoyT"]) S.fx[k] = Math.max(0, S.fx[k] - dt);
  if (S.mode !== "play") return;
  const sprint = keys.has("shift");
  let dx = (keys.has("d") || keys.has("arrowright") ? 1 : 0) - (keys.has("a") || keys.has("arrowleft") ? 1 : 0);
  let dy = (keys.has("s") || keys.has("arrowdown") ? 1 : 0) - (keys.has("w") || keys.has("arrowup") ? 1 : 0);
  const len = Math.hypot(dx, dy) || 1, speed = sprint ? 262 : 178;
  player.vx = dx / len * (dx || dy ? speed : 0); player.vy = dy / len * (dx || dy ? speed : 0);
  player.sprinting = sprint && !!(dx || dy);
  if (dx || dy) player.facing = { x: dx / len, y: dy / len };
  player.x += player.vx * dt; player.y += player.vy * dt;
  player.x = Math.max(FIELD.x + 24, Math.min(FIELD.x + FIELD.w - 24, player.x));
  player.y = Math.max(FIELD.y + 30, Math.min(FIELD.y + FIELD.h - 24, player.y));
  for (const r of layout.cover) { // cover is solid: slide around stalls
    const nx = Math.max(r.x, Math.min(r.x + r.w, player.x)), ny = Math.max(r.y, Math.min(r.y + r.h, player.y));
    const d = Math.hypot(player.x - nx, player.y - ny);
    if (d < 20 && d > 0) { player.x = nx + (player.x - nx) / d * 20; player.y = ny + (player.y - ny) / d * 20; }
    else if (d === 0) player.y = r.y + r.h + 20;
  }
  for (const seer of seers) {
    const target = seer.patrol[seer.wp % seer.patrol.length];
    const d = Math.hypot(target.x - seer.x, target.y - seer.y);
    const tickPause = layout.era === 4 && Math.floor(S.t) % 4 === 3;
    if (d < 8) seer.wp++;
    else if (!tickPause && S.fx.freeze <= 0) {
      const sp = seer.type.speed * (1 + S.oraclePhase * 0.15);
      seer.x += (target.x - seer.x) / d * sp * dt; seer.y += (target.y - seer.y) / d * sp * dt;
    }
    seer.prophecyAge += dt; seer.nearMissCooldown -= dt;
    if (S.fx.freeze <= 0) {
      seer.lockTimer -= dt;
      if (seer.lockTimer <= 0) lockProphecy(seer);
      const want = angleTo(seer, seer.ghost);
      let diff = want - seer.coneAngle;
      while (diff > Math.PI) diff -= Math.PI * 2; while (diff < -Math.PI) diff += Math.PI * 2;
      seer.coneAngle += diff * Math.min(1, dt * 2.6); // cone sweeps to the locked ghost — learnable
    }
  }
  const seen = seenBy(), cover = behindCover();
  const wrong = seers.some(s => s.locked && Math.hypot(s.ghost.x - player.x, s.ghost.y - player.y) > 130);
  breakProphecyToDrainHeat(Object.assign(S, { seen: !!seen, behindCover: cover,
    prophecyWrong: wrong, sprinting: player.sprinting, oraclePhase: S.oraclePhase }), dt);
  for (const seer of seers) if (seer.nearMissCooldown <= 0 && isNearMiss(seer, player, !!seen)) {
    seer.nearMissCooldown = 4; S.nearMisses++; S.coins += 15;
    banner("NEAR MISS! The prophecy landed where you are NOT (+15)", 2.4);
  }
  if (layout.oracle) {
    const phase = S.heat > 66 ? 2 : S.heat > 33 ? 1 : 0;
    if (phase !== S.oraclePhase) { S.oraclePhase = phase;
      banner(`${layout.oracle.name} — phase ${phase + 1}: ${layout.oracle.phases[phase]}`); }
  }
  if (S.heat >= 100) { S.caught++; banner("CAUGHT — the prophecy was right. Heist resets, anchors kept.", 4);
    const h = S.heist; loadHeist(h); return; }
  if (!relicTaken && Math.hypot(player.x - layout.relic.x, player.y - layout.relic.y) < 52) {
    offer = pricedRelicOffer(relic, S.heat); S.mode = "offer";
  }
  if (carrying && Math.hypot(player.x - layout.exit.x, player.y - layout.exit.y) < 52) finishHeist();
}
// ---------- drawing ----------
function text(str, x, y, size, color = "#fff", align = "left", bold = true) {
  ctx.fillStyle = color; ctx.font = `${bold ? "bold " : ""}${size}px system-ui`;
  ctx.textAlign = align; ctx.fillText(str, x, y);
}
function panel(x, y, w, h, fill = "rgba(20,16,48,.92)") {
  ctx.fillStyle = fill; ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = "rgba(255,209,102,.55)"; ctx.lineWidth = 2; ctx.stroke();
}
function drawTopStrip() {
  panel(16, 8, 1248, 80, "rgba(16,12,42,.94)");
  text("FUTURESIGHT", 32, 40, 30, "#ffd166");
  text("SEERS SEE WHERE YOU WILL BE IN 3 SECONDS", 32, 66, 16, "#fff");
  text("30 HEISTS · 10 SEERS · 72 RELICS · 48 ANCHORS · 6 ERAS · 5 ORACLES", 402, 38, 15.5, "#8be9fd");
  text(`${HEISTS_30[S.heist].name} · Era ${layout.era + 1}/6: ${era().rule}`, 402, 64, 13, "#e8d5f2");
  text(`🪙 ${S.coins}`, 1056, 38, 18, "#ffd166", "right");
  text(`banked ${S.banked} · near misses ${S.nearMisses}`, 1056, 64, 12.5, "#cfd8dc", "right");
  // Heat / alarm bar
  const seen = S.mode === "play" && seenBy();
  text(seen ? "⚠ IN THE PROPHECY!" : "HEAT", 1070, 32, 14, seen ? "#ff2d55" : "#fff");
  ctx.fillStyle = "#2b2d42"; ctx.beginPath(); ctx.roundRect(1070, 40, 178, 18, 9); ctx.fill();
  ctx.fillStyle = S.heat > 66 ? "#ff2d55" : S.heat > 33 ? "#ffb703" : "#06d6a0";
  if (S.heat > 1) { ctx.beginPath(); ctx.roundRect(1070, 40, 178 * S.heat / 100, 18, 9); ctx.fill(); }
  text(`${Math.round(S.heat)}%`, 1159, 54, 13, "#fff", "center");
  text(alarmVerdict(S.heat), 1248, 76, 12, "#cfd8dc", "right");
}
function drawSidePanel() {
  const x = 904, w = 352;
  panel(x, 96, w, 596);
  const o = offer || pricedRelicOffer(relic, S.heat);
  text("YOUR CALL", x + 18, 128, 24, "#ffd166");
  text(relic.name.length > 34 ? relic.name.slice(0, 34) + "…" : relic.name, x + 18, 152, 14.5, "#fff");
  text(`effect: ${relic.effect}`, x + 18, 172, 13, "#8be9fd");
  ctx.fillStyle = "#5a189a"; ctx.beginPath(); ctx.roundRect(x + 14, 184, w - 28, 74, 12); ctx.fill();
  text(`1  RUSH NOW — ${o.rush} coins`, x + 28, 212, 19, "#fff");
  text(`detect ${o.rushDetect}% · seers re-lock in ${o.rushSeconds}s`, x + 28, 238, 14.5, "#ffd6ff");
  ctx.fillStyle = "#0b5563"; ctx.beginPath(); ctx.roundRect(x + 14, 268, w - 28, 74, 12); ctx.fill();
  text(`2  WAIT 1 CYCLE — ${o.wait} coins (${o.waitPct}%)`, x + 28, 296, 19, "#fff");
  text(`detect ${o.waitDetect}% · safe in ${o.waitSeconds}s, cones freeze`, x + 28, 322, 14.5, "#caf0f8");
  const fc = forecastCoverage30s(seers, layout.exit, S.t);
  text(`FORECAST 30s — prophecy coverage ${fc.pct}%`, x + 18, 376, 16, "#ffd166");
  fc.slots.forEach((v, i) => { ctx.fillStyle = v ? "#ff2d55" : "#06d6a0";
    ctx.fillRect(x + 18 + i * 10.6, 386, 8.6, 20); });
  text(fc.safestIn >= 0 ? `exit route safest in ${fc.safestIn}s · red = prophecy covers exit` : "exit covered all 30s — falsify a ghost!",
    x + 18, 426, 13, "#cfd8dc");
  text("ANCHORS (keys)", x + 18, 456, 16, "#ffd166");
  const kinds = ["freeze", "falsify", "rewind", "phase", "still", "split", "delay", "blind"];
  kinds.forEach((k, i) => { const a = anchorByKey(k), col = i % 2, row = Math.floor(i / 2);
    const bx = x + 14 + col * 166, by = 466 + row * 40;
    ctx.fillStyle = S.anchors[k] ? "rgba(255,209,102,.16)" : "rgba(255,255,255,.06)";
    ctx.beginPath(); ctx.roundRect(bx, by, 158, 34, 8); ctx.fill();
    text(`${a.hotkey} ${a.name.replace(/^\w+ /, "")} ×${S.anchors[k]}`, bx + 8, by + 22, 12.5,
      S.anchors[k] ? "#fff" : "#8d99ae"); });
  text("LOOT LEDGER", x + 18, 646, 15, "#ffd166");
  text(S.ledger[0] || "nothing banked yet — steal the present", x + 18, 668, 13, "#cfd8dc");
}
function drawField() {
  drawMarketBackdrop(ctx, era(), S.t, S.heist);
  const seen = S.mode === "play" ? seenBy() : null;
  for (const seer of seers) drawProphecyCone(ctx, seer, coneLen(seer), halfAngle(seer), seen === seer, S.fx.freeze > 0);
  for (const r of layout.cover) drawCoverStall(ctx, r, era());
  drawRelicPedestal(ctx, relic, layout.relic, S.t, relicTaken);
  drawExitArch(ctx, layout.exit, !!carrying, S.t);
  const nearest = seers.reduce((a, s) => Math.hypot(s.x - player.x, s.y - player.y) <
    Math.hypot(a.x - player.x, a.y - player.y) ? s : a, seers[0]);
  for (const seer of seers) {
    drawGhostFuture(ctx, seer.ghost, S.t, !!seer.ghost.decoy);
    drawMythicSeer(ctx, seer, S.t, seer === nearest);
    const intent = patrolIntent(seer);
    ctx.fillStyle = "rgba(255,248,231,.88)";
    ctx.beginPath(); ctx.roundRect(seer.x - 62, seer.y - 66, 124, 32, 8); ctx.fill();
    text(`NEXT ${intent.next.x < seer.x ? "◀" : "▶"} THEN ${intent.then.y < seer.y ? "▲" : "▼"}`,
      seer.x, seer.y - 52, 11.5, "#3a2a5e", "center");
    const lockIn = Math.max(0, seer.lockTimer).toFixed(1);
    text(S.fx.freeze > 0 ? "prophecy frozen" : `re-locks in ${lockIn}s`, seer.x, seer.y - 39, 11, "#7b2cbf", "center");
  }
  if (S.fx.decoy && S.fx.decoyT > 0) drawGhostFuture(ctx, S.fx.decoy, S.t, true);
  drawKitsuneThief(ctx, player, S.t, !!carrying);
  if (S.bannerT > 0) { panel(90, 104, 740, 42, "rgba(90,24,154,.92)");
    text(S.banner.length > 78 ? S.banner.slice(0, 78) : S.banner, 460, 132, 16.5, "#fff", "center"); }
  text(recoveryHint(!!seen, behindCover()), FIELD.x + 14, FIELD.y + FIELD.h - 14, 15, "#3a2a5e");
  text("WASD move · SHIFT sprint · click = decoy future · E relic · Q/F/R/SPACE anchors",
    FIELD.x + FIELD.w - 14, FIELD.y + FIELD.h - 14, 13.5, "#3a2a5e", "right");
}
function drawShop() {
  ctx.fillStyle = "rgba(10,6,28,.72)"; ctx.fillRect(0, 0, 1280, 720);
  panel(190, 110, 900, 540, "rgba(20,16,48,.97)");
  text("ANCHOR SHOP — rewrite tomorrow before it happens", 640, 158, 27, "#ffd166", "center");
  text(`coins ${S.coins} · click an anchor to buy · ENTER = next heist`, 640, 186, 16, "#fff", "center");
  ANCHORS_48.filter(a => a.tier === Math.min(5, Math.floor(S.heist / 6))).slice(0, 8).forEach((a, i) => {
    const bx = 226 + (i % 2) * 436, by = 206 + Math.floor(i / 2) * 84;
    ctx.fillStyle = S.coins >= a.price ? "rgba(255,209,102,.15)" : "rgba(255,255,255,.05)";
    ctx.beginPath(); ctx.roundRect(bx, by, 420, 72, 12); ctx.fill();
    text(`${a.name} — ${a.price}🪙  [${a.hotkey}] ×${S.anchors[a.key]}`, bx + 16, by + 28, 16.5, "#fff");
    text(a.effect.length > 58 ? a.effect.slice(0, 58) + "…" : a.effect, bx + 16, by + 52, 13, "#8be9fd");
  });
  text("ERA MAP — 30 heists, ★ = oracle", 640, 566, 16, "#ffd166", "center");
  eraMapDots(S.heist).forEach((d, i) => {
    const x = 300 + (i % 15) * 46, y = 592 + Math.floor(i / 15) * 34;
    ctx.fillStyle = d.state === "done" ? "#06d6a0" : d.state === "here" ? "#ffd166" : "#3a3a5e";
    ctx.beginPath(); ctx.arc(x, y, 13, 0, 7); ctx.fill();
    text(d.oracle ? "★" : String(i + 1), x, y + 5, 12, "#14213d", "center");
  });
}
function draw() {
  drawField(); drawTopStrip(); drawSidePanel();
  if (S.mode === "offer") { panel(240, 300, 560, 120, "rgba(90,24,154,.95)");
    text("YOUR CALL — the prophecy re-locks in 3s", 520, 338, 22, "#ffd166", "center");
    text("Press 1 RUSH full price   ·   Press 2 WAIT one cycle", 520, 376, 19, "#fff", "center");
    text("or click RUSH / WAIT in the right panel", 520, 402, 14, "#e8d5f2", "center"); }
  if (S.mode === "shop") drawShop();
}
// ---------- input ----------
addEventListener("keydown", e => {
  const k = e.key.toLowerCase(); keys.add(k);
  if ([" ", "arrowup", "arrowdown"].includes(k)) e.preventDefault();
  if (S.mode === "offer" && k === "1") answerCall(true);
  else if (S.mode === "offer" && k === "2") answerCall(false);
  else if (S.mode === "shop" && (k === "enter" || k === "n")) loadHeist(S.heist + 1);
  else if (k === "q") useAnchor("freeze"); else if (k === "f") useAnchor("falsify");
  else if (k === "r" && S.mode === "play") useAnchor("rewind");
  else if (k === " ") useAnchor("phase"); else if (k === "c") useAnchor("still");
  else if (k === "x") useAnchor("split"); else if (k === "v") useAnchor("delay");
  else if (k === "b") useAnchor("blind");
  else if (k === "n" && S.mode === "play" && carrying) loadHeist(S.heist + 1);
});
addEventListener("keyup", e => keys.delete(e.key.toLowerCase()));
canvas.addEventListener("mousemove", e => { const r = canvas.getBoundingClientRect();
  mouse = { x: (e.clientX - r.left) * 1280 / r.width, y: (e.clientY - r.top) * 720 / r.height }; });
canvas.addEventListener("click", () => {
  if (S.mode === "offer") { if (mouse.x > 904 && mouse.y > 184 && mouse.y < 258) answerCall(true);
    else if (mouse.x > 904 && mouse.y >= 268 && mouse.y < 342) answerCall(false); return; }
  if (S.mode === "shop") {
    ANCHORS_48.filter(a => a.tier === Math.min(5, Math.floor(S.heist / 6))).slice(0, 8).forEach((a, i) => {
      const bx = 226 + (i % 2) * 436, by = 206 + Math.floor(i / 2) * 84;
      if (mouse.x > bx && mouse.x < bx + 420 && mouse.y > by && mouse.y < by + 72 && S.coins >= a.price) {
        S.coins -= a.price; S.anchors[a.key]++; banner(`Bought ${a.name}`); }
    }); return;
  }
  if (S.mode === "play" && mouse.x < FIELD.x + FIELD.w) useAnchor("falsify");
});
// ---------- staged screenshots (real renders of this same code) ----------
function stageShot(n) {
  if (n === 1) { loadHeist(6); S.heat = 62; player.x = 420; player.y = 486; player.vx = 118; player.vy = -34;
    const spots = [[118, 318], [330, 408], [618, 580], [120, 566]];
    seers.forEach((s, i) => { if (spots[i]) { s.x = spots[i][0]; s.y = spots[i][1]; }
      s.ghost = predictPlayerIn3Seconds(player); s.coneAngle = angleTo(s, s.ghost); s.locked = true; });
    banner("NEAR MISS! The prophecy landed where you are NOT — feint, stop, or hide"); S.bannerT = 99; }
  if (n === 2) { loadHeist(11); S.heat = 34; const r = layout.cover.find(c => c.y > 300 && c.y < 500) || layout.cover[2];
    player.x = r.x + r.w / 2; player.y = r.y + r.h + 40; player.vx = 0; player.vy = 0;
    const spots = [[110, 322], [762, 332], [662, 640], [292, 642], [560, 180], [420, 620]];
    seers.forEach((s, i) => { if (spots[i]) { s.x = spots[i][0]; s.y = spots[i][1]; }
      s.ghost = { x: player.x + 230, y: player.y - 110 }; s.coneAngle = angleTo(s, s.ghost); });
    banner("Behind cover the prophecy is WRONG — heat drains, wait for the re-lock"); S.bannerT = 99; }
  if (n === 3) { loadHeist(16); S.mode = "shop"; S.coins = 1240; S.ledger = ["Echo Crown of the Paper Moon: +980"]; }
  if (n === 4) { loadHeist(29); S.heat = 74; S.oraclePhase = 2; player.x = 428; player.y = 516;
    player.vx = 105; player.vy = -52;
    const spots = [[128, 322], [620, 300], [240, 470], [824, 520], [470, 238], [650, 600], [150, 620]];
    seers.forEach((s, i) => { if (spots[i]) { s.x = spots[i][0]; s.y = spots[i][1]; }
      s.ghost = predictPlayerIn3Seconds(player); s.coneAngle = angleTo(s, s.ghost); });
    banner("ORACLE ECLIPSE phase 3: the final wrong prophecy — break it or be caught"); S.bannerT = 99; }
}
loadHeist(6);
const shot = Number(new URLSearchParams(location.search).get("shot") || 0);
if (shot >= 1 && shot <= 4) stageShot(shot);
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!shot) update(dt); else S.t += dt;
  draw(); requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.__futuresight = { state: () => ({ player, heist: S.heist, heat: S.heat, mode: S.mode,
    seen: !!seenBy(), behindCover: behindCover(), cover: layout.cover,
    carrying, banked: S.banked, coins: S.coins, anchors: S.anchors, offer: !!offer,
    seers: seers.map(s => ({ x: s.x, y: s.y, ghost: s.ghost, type: s.type.key, coneAngle: s.coneAngle })) }),
  counts: [HEISTS_30.length, SEER_TYPES_10.length, RELICS_72.length, ANCHORS_48.length, ERAS_6.length, ORACLES_5.length],
  loadHeist, useAnchor, answerCall };
