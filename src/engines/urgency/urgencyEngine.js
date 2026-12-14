import { calculateBuffer, DEFAULT_SAFETY_ALLOWANCE } from "./bufferCalculator.js";

// Provisional prototype thresholds, NOT validated railway safety rules.
export const URGENCY = Object.freeze({ CALM: "calm", TIGHT: "tight", CRITICAL: "critical" });

export const CALM_THRESHOLD_MIN = 5;

export function classifyUrgency(buffer) {
  if (buffer <= 0) return URGENCY.CRITICAL;
  if (buffer <= CALM_THRESHOLD_MIN) return URGENCY.TIGHT;
  return URGENCY.CALM;
}

/** T_a grows when the walk is less predictable (crowds, step-free routing). */
export function safetyAllowanceFor({ congestion = 0, stepFree = false } = {}) {
  let t = DEFAULT_SAFETY_ALLOWANCE;
  if (congestion > 0.6) t += 1;
  if (stepFree) t += 1;
  return t;
}

const GUIDANCE = {
  [URGENCY.CALM]: "You have time. Follow the green path at a normal pace.",
  [URGENCY.TIGHT]: "Connection is tight. Head to the platform now.",
  [URGENCY.CRITICAL]: "Go directly to the platform immediately.",
};

/**
 * Evaluates a journey snapshot.
 * @param {{timeToDeparture:number, walkingTime:number, safetyAllowance?:number}} input
 */
export function evaluateJourney(input) {
  const buffer = calculateBuffer(input);
  const urgency = classifyUrgency(buffer);
  return {
    buffer,
    urgency,
    guidance: GUIDANCE[urgency],
    pulseSpeed: urgency === URGENCY.CALM ? "slow" : urgency === URGENCY.TIGHT ? "fast" : "alert",
  };
}
