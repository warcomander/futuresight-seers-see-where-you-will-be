// NEAR_MISS_ALARM_RECOVERY: breakProphecyToDrainHeat — a wrong prophecy is your way back from a full alarm.
export function heatRate({ seen, behindCover, prophecyWrong, sprinting, oraclePhase = 0 }) {
  if (seen) return 34 + oraclePhase * 7 + (sprinting ? 10 : 0);
  if (behindCover) return -26;
  if (prophecyWrong) return -17;
  return -9;
}
// A near miss: the ghost landed close, but YOU are not where the prophecy said.
export function isNearMiss(seer, player, seen) {
  const ghostGap = Math.hypot(seer.ghost.x - player.x, seer.ghost.y - player.y);
  return !seen && ghostGap < 120 && seer.locked;
}
export function breakProphecyToDrainHeat(state, dt) {
  const rate = heatRate(state);
  state.heat = Math.max(0, Math.min(100, state.heat + rate * dt));
  return rate;
}
export function alarmVerdict(heat) {
  if (heat >= 100) return "caught";
  if (heat >= 70) return "the prophecy is closing in";
  if (heat >= 40) return "seers smell a true future";
  if (heat > 0) return "prophecy losing you";
  return "the prophecy is wrong — you are free";
}
export function recoveryHint(seen, behindCover) {
  if (seen) return "FEINT! Stop or turn — make the +3s ghost wrong";
  if (behindCover) return "Cover shadow: heat drains fast here";
  return "Stand where the prophecy is wrong";
}
