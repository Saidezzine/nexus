// Walking-time model. Pure functions, minutes and metres.
// Constants are provisional prototype values, not validated measurements.

export const BASE_SPEED_M_PER_MIN = 72; // about 1.2 m/s
export const CONGESTION_MAX_SLOWDOWN = 0.5; // full congestion adds 50% to walking time
export const ELEVATOR_WAIT_MIN = 1;
export const ELEVATOR_OUT_DETOUR_MIN = 3;

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

/**
 * @param {{distanceM:number, speedFactor?:number, congestion?:number, stepFree?:boolean, elevatorAvailable?:boolean}} input
 *  speedFactor: 1 = normal, 0.6 = much slower. congestion: 0 (empty) to 1 (packed).
 * @returns {{minutes:number, base:number, congestionExtra:number, accessibilityExtra:number, notes:string[]}}
 */
export function estimateWalkingTime({
  distanceM,
  speedFactor = 1,
  congestion = 0,
  stepFree = false,
  elevatorAvailable = true,
}) {
  const speed = BASE_SPEED_M_PER_MIN * Math.max(speedFactor, 0.1);
  const base = distanceM / speed;
  const congestionExtra = base * CONGESTION_MAX_SLOWDOWN * clamp(congestion, 0, 1);

  let accessibilityExtra = 0;
  const notes = [];
  if (stepFree) {
    if (elevatorAvailable) {
      accessibilityExtra = ELEVATOR_WAIT_MIN;
      notes.push("Includes waiting for the elevator");
    } else {
      accessibilityExtra = ELEVATOR_OUT_DETOUR_MIN;
      notes.push("Elevator out of service: longer step-free detour");
    }
  }
  if (congestion > 0.6) notes.push("Station is crowded");
  if (speedFactor < 1) notes.push("Adjusted to your walking speed");

  return { minutes: base + congestionExtra + accessibilityExtra, base, congestionExtra, accessibilityExtra, notes };
}
