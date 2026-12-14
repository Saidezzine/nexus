import { calculateActivityBuffer, DEFAULT_SAFETY_ALLOWANCE } from "../urgency/bufferCalculator.js";
import { estimateWalkingTime } from "../urgency/walkingTime.js";

export const VERDICT = Object.freeze({ GO: "go", QUICK: "quick", RISKY: "risky", SKIP: "skip" });

// Provisional prototype values.
const QUEUE_WORST_CASE_FACTOR = 1.5; // queues are uncertain; test the plan against a longer one
const COMFORTABLE_SPARE_MIN = 3;

const r1 = (n) => Math.round(n * 10) / 10;

/** Walking legs come from explicit minutes (simple data) or from distances (model). */
function resolveLegs(place, opts) {
  const model = { speedFactor: opts.speedFactor, congestion: opts.congestion }; // step-free applies to the platform route only
  const walkTo = place.walkTo ?? estimateWalkingTime({ distanceM: place.distanceToM, ...model }).minutes;
  const walkBack = place.walkBack ?? estimateWalkingTime({ distanceM: place.distanceBackM, ...model }).minutes;
  return { walkTo, walkBack };
}

function explain(verdict, place, { walkTo, walkBack, queue, spare }) {
  const detour = r1(walkTo + walkBack);
  const q = r1(queue);
  switch (verdict) {
    case VERDICT.GO:
      return `${place.name} fits comfortably: about ${detour} min walking plus a ~${q} min queue, and you still keep ${r1(spare)} spare min. It is optional.`;
    case VERDICT.QUICK:
      return `${place.name} works for a quick stop: about ${detour} min walking plus a ~${q} min queue leaves ${r1(spare)} spare min, and it still fits if the queue is longer. Watch your countdown.`;
    case VERDICT.RISKY:
      return `${place.name} only fits if the queue stays short (~${q} min expected). A longer queue would put your connection at risk, so I would skip it.`;
    default:
      return `${place.name} does not fit: walking (${detour} min) and queueing (~${q} min) would leave you ${r1(Math.abs(spare))} min short of a safe margin.`;
  }
}

/**
 * Decides whether an activity fits and explains why. Never pressures the passenger to buy anything.
 * @param {{timeToDeparture:number, walkingTime:number, safetyAllowance?:number}} journey
 * @param {{name:string, type:string, queue:number, walkTo?:number, walkBack?:number, distanceToM?:number, distanceBackM?:number}} place
 * @param {{speedFactor?:number, congestion?:number}} opts
 */
export function evaluateActivity(journey, place, opts = {}) {
  const safetyBuffer = journey.safetyAllowance ?? DEFAULT_SAFETY_ALLOWANCE;
  const { walkTo, walkBack } = resolveLegs(place, opts);
  const queue = place.queue * (1 + (opts.congestion ?? 0));
  const worstQueue = queue * QUEUE_WORST_CASE_FACTOR;

  const base = {
    timeToDeparture: journey.timeToDeparture,
    walkingTime: journey.walkingTime,
    walkToActivity: walkTo,
    walkBack,
    safetyBuffer,
  };
  const spare = calculateActivityBuffer({ ...base, queue });
  const spareWorst = calculateActivityBuffer({ ...base, queue: worstQueue });

  let verdict;
  if (spareWorst >= COMFORTABLE_SPARE_MIN) verdict = VERDICT.GO;
  else if (spareWorst >= 0) verdict = VERDICT.QUICK;
  else if (spare >= 0) verdict = VERDICT.RISKY;
  else verdict = VERDICT.SKIP;

  return {
    place,
    verdict,
    fits: verdict === VERDICT.GO || verdict === VERDICT.QUICK,
    spare,
    spareWorst,
    reason: explain(verdict, place, { walkTo, walkBack, queue, spare }),
  };
}

/** Evaluates every activity place (facilities such as elevators are not activities), best fit first. */
export function recommendActivities(journey, places, opts = {}) {
  return places
    .filter((p) => (p.kind ?? "activity") === "activity")
    .map((p) => evaluateActivity(journey, p, opts))
    .sort((a, b) => b.spare - a.spare);
}
