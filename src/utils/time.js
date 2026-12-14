export function formatCountdown(totalSeconds) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function formatClock(ms) {
  return new Date(ms).toLocaleTimeString("de-AT", { hour: "2-digit", minute: "2-digit", hour12: false });
}
