/**
 * Simulated, rule-based assistant. It only reads results the decision engine already
 * produced (ctx.status, ctx.walk, ctx.recommendations) and explains them.
 * Replaced by an AI engine in Phase 4; keep the same (question, context) => answer contract.
 */
export function answerQuestion(question, ctx) {
  const q = question.toLowerCase();
  const { journey, timeToDeparture, walkingTime, status, walk, recommendations, safetyAllowance, nearestElevator } = ctx;
  const byType = (type) => recommendations.find((r) => r.place.type === type);
  const min = (n) => Math.round(n);

  if (/coffee|café|cafe/.test(q)) return byType("coffee")?.reason ?? "I have no café on the map.";
  if (/toilet|restroom|wc/.test(q)) return byType("toilet")?.reason ?? "I have no restrooms on the map.";
  if (/shop|kiosk/.test(q)) return byType("shop")?.reason ?? "I have no shop on the map.";

  if (/platform|where is my/.test(q)) {
    return `Your train ${journey.train.number} leaves from platform ${journey.train.platform}, about ${min(walkingTime)} min on foot. Open Navigate for the route.`;
  }
  if (/minute|time|how long|left/.test(q)) {
    return `About ${min(timeToDeparture)} min until departure. After ${min(walkingTime)} min walking and a ${safetyAllowance} min safety allowance you have ${Math.floor(status.buffer)} min spare (${status.urgency}).`;
  }
  if (/delay|late|miss/.test(q)) {
    return journey.train.delayMinutes > 0
      ? `RJX 765 is delayed by ${journey.train.delayMinutes} min. I have already added that to your countdown.`
      : "If the train is delayed or the platform changes, NEXUS recalculates your buffer and route. You can simulate this on Home.";
  }
  if (/elevator|lift|wheelchair|stairs|step/.test(q)) {
    if (!nearestElevator) {
      return `The elevator is out of service. ${walk.notes.join(". ") || "Step-free routing uses the longer ramp route."}`;
    }
    return `The nearest elevator is about ${Math.round(nearestElevator.distanceM)} m away (${Math.max(1, Math.round(nearestElevator.minutes))} min). Choose Elevator under Navigate for directions, or turn on step-free routing in Profile.`;
  }
  if (/other train|alternative/.test(q)) {
    return "Alternative journeys need real timetable data, planned for a later phase.";
  }
  return "I can help with time left, platform directions, coffee, restrooms or elevators.";
}
