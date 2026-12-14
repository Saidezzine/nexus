// Pure functions. No React, no browser APIs: reusable in web, AR glasses, Unity bridges.
// All values are in minutes.

export const DEFAULT_SAFETY_ALLOWANCE = 2; // T_a (provisional prototype value)

/** B = Td - Tw - Ta */
export function calculateBuffer({ timeToDeparture, walkingTime, safetyAllowance = DEFAULT_SAFETY_ALLOWANCE }) {
  return timeToDeparture - walkingTime - safetyAllowance;
}

/** Ba = Td - Tw - Tc - Tq - Tr - Ts */
export function calculateActivityBuffer({
  timeToDeparture,
  walkingTime,
  walkToActivity,
  queue,
  walkBack,
  safetyBuffer = DEFAULT_SAFETY_ALLOWANCE,
}) {
  return timeToDeparture - walkingTime - walkToActivity - queue - walkBack - safetyBuffer;
}

/** Adjust walking time by the passenger's walking speed (1 = normal, <1 slower). */
export function adjustWalkingTime(baseMinutes, speedFactor = 1) {
  if (!speedFactor || speedFactor <= 0) return baseMinutes;
  return Math.ceil(baseMinutes / speedFactor);
}
