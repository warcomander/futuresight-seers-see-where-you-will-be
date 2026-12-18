// NEON_MYTHOLOGY_SEER_ART: original canvas-drawn kitsune thief and ten mythic seers over a layered neon market.
export const FIELD = { x: 24, y: 96, w: 864, h: 596 };
function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
export function drawMarketBackdrop(c, era, t, heistIndex) {
  const g = c.createLinearGradient(0, 0, 0, 720);
  g.addColorStop(0, era.sky); g.addColorStop(0.24, era.sky); g.addColorStop(0.26, era.floor); g.addColorStop(1, era.floorAlt);
  c.fillStyle = g; c.fillRect(0, 0, 1280, 720);
  // Sky band: moon planet, spires, hanging cables with lanterns (behind the HUD strip).
  c.fillStyle = "#ffe9b8"; c.beginPath(); c.arc(1120, 44, 26, 0, 7); c.fill();
  c.strokeStyle = "rgba(255,233,184,.75)"; c.lineWidth = 4;
  c.beginPath(); c.ellipse(1120, 48, 46, 12, -0.35, 0, 7); c.stroke();
  c.fillStyle = "rgba(255,255,255,.85)";
  for (let i = 0; i < 40; i++) { const x = (i * 173 + heistIndex * 31) % 1280, y = 8 + (i * 37) % 74; c.fillRect(x, y, 2.4, 2.4); }
  c.fillStyle = "rgba(10,6,28,.55)";
  for (let i = 0; i < 9; i++) { const x = i * 150 + 20, h = 46 + (i * 29 + heistIndex * 7) % 40;
    c.beginPath(); c.moveTo(x, 96); c.lineTo(x + 26, 96 - h); c.lineTo(x + 52, 96); c.fill();
    c.fillRect(x + 22, 96 - h - 12, 8, 14); }
  c.strokeStyle = "rgba(20,12,40,.8)"; c.lineWidth = 2;
  for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(i * 340, 92);
    c.quadraticCurveTo(i * 340 + 170, 128, i * 340 + 340, 92); c.stroke();
    for (let j = 1; j < 6; j++) { const x = i * 340 + j * 56, y = 96 + Math.sin(j / 6 * Math.PI) * 20;
      c.fillStyle = j % 2 ? "#ffd166" : era.accent; c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill(); } }
  // Bright readable floor tiles + prophecy lane rings.
  c.strokeStyle = "rgba(90,60,20,.16)"; c.lineWidth = 1;
  for (let x = FIELD.x; x <= FIELD.x + FIELD.w; x += 54) { c.beginPath(); c.moveTo(x, FIELD.y); c.lineTo(x, FIELD.y + FIELD.h); c.stroke(); }
  for (let y = FIELD.y; y <= FIELD.y + FIELD.h; y += 54) { c.beginPath(); c.moveTo(FIELD.x, y); c.lineTo(FIELD.x + FIELD.w, y); c.stroke(); }
  c.strokeStyle = "rgba(123,44,191,.20)"; c.lineWidth = 3; c.setLineDash([10, 12]);
  c.beginPath(); c.ellipse(456, 394, 330, 215, 0, 0, 7); c.stroke(); c.setLineDash([]);
  c.strokeStyle = "#3a2a5e"; c.lineWidth = 5; c.strokeRect(FIELD.x, FIELD.y, FIELD.w, FIELD.h);
}
export function drawCoverStall(c, r, era) {
  c.fillStyle = "rgba(40,24,60,.28)"; rr(c, r.x + 7, r.y + r.h - 4, r.w, 16, 8); c.fill(); // readable shadow side
  c.fillStyle = era.cover; rr(c, r.x, r.y + 14, r.w, r.h - 14, 7); c.fill();
  c.strokeStyle = "rgba(30,16,8,.65)"; c.lineWidth = 3; rr(c, r.x, r.y + 14, r.w, r.h - 14, 7); c.stroke();
  for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? "#fff3d6" : era.awning; // striped stall awning
    const x = r.x - 5 + i * (r.w + 10) / 6;
    c.beginPath(); c.moveTo(x, r.y + 20); c.lineTo(x + (r.w + 10) / 6, r.y + 20);
    c.lineTo(x + (r.w + 10) / 6 - 5, r.y - 4); c.lineTo(x + 5, r.y - 4); c.fill();
    c.beginPath(); c.arc(x + (r.w + 10) / 12, r.y + 20, (r.w + 10) / 12, 0, Math.PI); c.fill(); }
  c.strokeStyle = "rgba(30,16,8,.5)"; c.lineWidth = 2;
  c.beginPath(); c.moveTo(r.x - 5, r.y - 4); c.lineTo(r.x + r.w + 5, r.y - 4); c.stroke();
  c.fillStyle = "rgba(255,209,102,.9)";
  for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(r.x + 16 + i * (r.w - 30) / 3, r.y + r.h - 16, 6, 0, 7); c.fill(); }
  c.fillStyle = "#fff"; c.font = "bold 11px system-ui"; c.textAlign = "center";
  c.fillText("COVER", r.x + r.w / 2, r.y + 34);
}
export function drawProphecyCone(c, seer, coneLen, halfAngle, danger, frozen) {
  const a = seer.coneAngle;
  const grad = c.createRadialGradient(seer.x, seer.y, 20, seer.x, seer.y, coneLen);
  grad.addColorStop(0, danger ? "rgba(255,45,85,.55)" : "rgba(255,183,3,.50)");
  grad.addColorStop(1, danger ? "rgba(255,45,85,.06)" : "rgba(255,183,3,.05)");
  c.fillStyle = grad; c.beginPath(); c.moveTo(seer.x, seer.y);
  c.arc(seer.x, seer.y, coneLen, a - halfAngle, a + halfAngle); c.closePath(); c.fill();
  c.strokeStyle = danger ? "#ff2d55" : "#ffb703"; c.lineWidth = 2.5; c.setLineDash([7, 6]);
  c.beginPath(); c.moveTo(seer.x, seer.y);
  c.lineTo(seer.x + Math.cos(a - halfAngle) * coneLen, seer.y + Math.sin(a - halfAngle) * coneLen);
  c.moveTo(seer.x, seer.y);
  c.lineTo(seer.x + Math.cos(a + halfAngle) * coneLen, seer.y + Math.sin(a + halfAngle) * coneLen); c.stroke(); c.setLineDash([]);
  if (frozen) { c.fillStyle = "#caf0f8"; c.font = "bold 13px system-ui"; c.textAlign = "center";
    c.fillText("FROZEN", seer.x, seer.y - 44); }
}
export function drawGhostFuture(c, rawGhost, t, decoy = false) {
  const ghost = { x: Math.max(FIELD.x + 46, Math.min(FIELD.x + FIELD.w - 46, rawGhost.x)),
    y: Math.max(FIELD.y + 40, Math.min(FIELD.y + FIELD.h - 30, rawGhost.y)) };
  const pulse = 13 + Math.sin(t * 6) * 3;
  c.strokeStyle = decoy ? "#06d6a0" : "#ef476f"; c.lineWidth = 3.5; c.setLineDash([5, 5]);
  c.beginPath(); c.arc(ghost.x, ghost.y, pulse + 8, 0, 7); c.stroke(); c.setLineDash([]);
  c.fillStyle = decoy ? "rgba(6,214,160,.35)" : "rgba(239,71,111,.35)";
  c.beginPath(); c.arc(ghost.x, ghost.y, pulse, 0, 7); c.fill();
  c.fillStyle = "#fff"; c.font = "bold 13px system-ui"; c.textAlign = "center";
  c.fillText(decoy ? "DECOY FUTURE" : "+3s YOU?", ghost.x, ghost.y - pulse - 12);
  c.font = "bold 15px system-ui"; c.fillText("✕", ghost.x, ghost.y + 5);
}
function ears(c, x, y, color, kind) {
  c.fillStyle = color;
  if (kind === "horns" || kind === "pointy") for (const s of [-1, 1]) {
    c.beginPath(); c.moveTo(x + s * 12, y - 12); c.lineTo(x + s * 20, y - 34); c.lineTo(x + s * 4, y - 20); c.fill(); }
  if (kind === "long") for (const s of [-1, 1]) { c.beginPath(); c.ellipse(x + s * 11, y - 30, 6, 18, s * 0.35, 0, 7); c.fill(); }
  if (kind === "wings") for (const s of [-1, 1]) { c.beginPath();
    c.moveTo(x + s * 16, y + 2); c.quadraticCurveTo(x + s * 46, y - 22, x + s * 40, y + 16);
    c.quadraticCurveTo(x + s * 26, y + 8, x + s * 16, y + 16); c.fill(); }
}
export function drawKitsuneThief(c, p, t, carrying) {
  const bob = Math.sin(t * 10) * 2;
  c.fillStyle = "rgba(40,24,60,.3)"; c.beginPath(); c.ellipse(p.x, p.y + 24, 24, 8, 0, 0, 7); c.fill();
  for (let i = -1; i <= 1; i++) { c.fillStyle = i ? "#ff8c42" : "#ffb703"; // three tails
    c.beginPath(); c.moveTo(p.x - 8, p.y + 14);
    c.quadraticCurveTo(p.x - 34, p.y + i * 16, p.x - 40, p.y - 8 + i * 18);
    c.quadraticCurveTo(p.x - 20, p.y + 2 + i * 8, p.x - 4, p.y + 20); c.fill(); }
  c.fillStyle = "#1d3557"; rr(c, p.x - 15, p.y - 2 + bob, 30, 28, 10); c.fill();
  c.fillStyle = "#ffd166"; c.fillRect(p.x - 15, p.y + 8 + bob, 30, 6);
  ears(c, p.x, p.y - 16 + bob, "#ff8c42", "pointy");
  c.fillStyle = "#fff1e0"; c.beginPath(); c.arc(p.x, p.y - 14 + bob, 17, 0, 7); c.fill();
  c.fillStyle = "#ff8c42"; c.beginPath(); c.arc(p.x, p.y - 20 + bob, 15, Math.PI, 7); c.fill();
  c.fillStyle = "#14213d"; c.beginPath(); c.arc(p.x - 6, p.y - 14 + bob, 2.6, 0, 7); c.arc(p.x + 6, p.y - 14 + bob, 2.6, 0, 7); c.fill();
  c.fillStyle = "#e4572e"; c.beginPath(); c.arc(p.x, p.y - 7 + bob, 3, 0, 7); c.fill();
  if (carrying) { c.fillStyle = "#ffd166"; c.beginPath(); c.arc(p.x + 20, p.y - 26 + bob, 9, 0, 7); c.fill();
    c.strokeStyle = "#b8860b"; c.lineWidth = 2.5; c.stroke(); }
  c.fillStyle = "#14213d"; c.font = "bold 12px system-ui"; c.textAlign = "center";
  c.fillText("YOU · KITSUNE", p.x, p.y + 42);
}
const SEER_EARS = { owl: "pointy", sphinx: "long", cyclops: "horns", crane: "wings", serpent: "horns",
  jackal: "long", moth: "wings", tortoise: "none", raven: "wings", lion: "none" };
export function drawMythicSeer(c, seer, t, nearest) {
  const { x, y, type } = seer, bob = Math.sin(t * 5 + seer.stepPhase) * 2;
  if (nearest) for (let i = 0; i < 3; i++) { const r = 30 + ((t * 46 + i * 26) % 78);
    c.strokeStyle = `rgba(20,33,61,${0.5 - r / 220})`; c.lineWidth = 3;
    c.beginPath(); c.ellipse(x, y + 24, r, r * 0.36, 0, 0, 7); c.stroke(); }
  c.fillStyle = "rgba(40,24,60,.3)"; c.beginPath(); c.ellipse(x, y + 26, 26, 8, 0, 0, 7); c.fill();
  if (type.key === "lion") { c.fillStyle = "#b5651d"; c.beginPath(); c.arc(x, y - 14 + bob, 27, 0, 7); c.fill(); }
  if (type.key === "tortoise") { c.fillStyle = "#386641"; c.beginPath(); c.ellipse(x, y + 8, 30, 22, 0, 0, 7); c.fill();
    c.strokeStyle = "#a7c957"; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y + 8, 20, 14, 0, 0, 7); c.stroke(); }
  if (type.key === "serpent") { c.strokeStyle = type.color; c.lineWidth = 13; c.lineCap = "round";
    c.beginPath(); c.moveTo(x - 26, y + 22); c.quadraticCurveTo(x + 24, y + 26, x + 4, y + 2); c.stroke(); }
  c.fillStyle = type.robe; c.beginPath();
  c.moveTo(x - 19, y + 26); c.lineTo(x - 12, y - 4 + bob); c.lineTo(x + 12, y - 4 + bob); c.lineTo(x + 19, y + 26); c.fill();
  c.fillStyle = "#ffd166"; c.fillRect(x - 13, y + 8 + bob, 26, 5);
  ears(c, x, y - 14 + bob, type.color, SEER_EARS[type.key]);
  c.fillStyle = type.color; c.beginPath(); c.arc(x, y - 14 + bob, 17, 0, 7); c.fill();
  c.fillStyle = "#fff8e7"; c.beginPath(); c.ellipse(x, y - 9 + bob, 10, 8, 0, 0, 7); c.fill();
  if (type.key === "cyclops") { c.fillStyle = "#fff"; c.beginPath(); c.arc(x, y - 17 + bob, 8, 0, 7); c.fill();
    c.fillStyle = "#d90429"; c.beginPath(); c.arc(x, y - 17 + bob, 4, 0, 7); c.fill(); }
  else { c.fillStyle = "#14213d";
    c.beginPath(); c.arc(x - 6, y - 16 + bob, 3, 0, 7); c.arc(x + 6, y - 16 + bob, 3, 0, 7); c.fill();
    c.fillStyle = "#ffb703"; c.beginPath(); c.arc(x, y - 26 + bob, 4.5, 0, 7); c.fill(); } // third eye
  c.fillStyle = "#14213d"; c.font = "bold 12px system-ui"; c.textAlign = "center";
  c.fillText(type.name.toUpperCase(), x, y + 44);
}
export function drawExitArch(c, exit, open, t) {
  const glow = open ? "#06d6a0" : "#2a9d8f";
  c.fillStyle = "rgba(6,214,160,.20)"; c.beginPath(); c.ellipse(exit.x, exit.y + 18, 52, 18, 0, 0, 7); c.fill();
  c.strokeStyle = glow; c.lineWidth = 9; c.lineCap = "round";
  c.beginPath(); c.moveTo(exit.x - 34, exit.y + 34); c.lineTo(exit.x - 34, exit.y - 38);
  c.quadraticCurveTo(exit.x, exit.y - 74, exit.x + 34, exit.y - 38); c.lineTo(exit.x + 34, exit.y + 34); c.stroke();
  c.fillStyle = open ? "#06d6a0" : "#2a9d8f"; rr(c, exit.x - 34, exit.y - 96, 68, 26, 8); c.fill();
  c.fillStyle = "#fff"; c.font = "bold 17px system-ui"; c.textAlign = "center";
  c.fillText("EXIT", exit.x, exit.y - 78);
  if (open) { c.fillStyle = "#ffd166"; c.font = "bold 13px system-ui";
    c.fillText("ESCAPE UNSEEN →", exit.x, exit.y + 54 + Math.sin(t * 5) * 2); }
}
export function drawRelicPedestal(c, relic, pos, t, taken) {
  if (taken) return;
  c.fillStyle = "rgba(255,209,102,.3)"; c.beginPath(); c.arc(pos.x, pos.y, 40 + Math.sin(t * 4) * 5, 0, 7); c.fill();
  c.fillStyle = "#4a3566"; rr(c, pos.x - 26, pos.y + 12, 52, 26, 6); c.fill();
  c.fillStyle = "#ffd166"; c.beginPath();
  c.moveTo(pos.x, pos.y - 34); c.lineTo(pos.x + 17, pos.y - 6); c.lineTo(pos.x, pos.y + 14); c.lineTo(pos.x - 17, pos.y - 6); c.fill();
  c.strokeStyle = "#b8860b"; c.lineWidth = 3; c.stroke();
  c.fillStyle = "#14213d"; c.font = "bold 12px system-ui"; c.textAlign = "center";
  c.fillText("RELIC", pos.x, pos.y + 56);
}
