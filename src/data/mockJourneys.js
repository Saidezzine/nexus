// Simulated data. Replace with railway API integration in Phase 4.
const clock = (ms) =>
  new Date(ms).toLocaleTimeString("de-AT", { hour: "2-digit", minute: "2-digit", hour12: false });

export function createJourneyFromScenario(scenario) {
  const departureAt = Date.now() + scenario.minutesToDeparture * 60_000;
  return {
    id: "journey_001",
    scenarioId: scenario.id,
    passenger: { sessionId: "session_001", optedIn: true, name: "Zinou" },
    train: {
      number: "RJX 765",
      destination: "Vienna",
      departureAt, // scheduled
      delayMinutes: scenario.delayMinutes,
      departureLabel: clock(departureAt),
      platform: scenario.platform,
    },
    station: { name: "Linz Hauptbahnhof", ...scenario.station, platformNode: `platform_${scenario.platform}` },
    alerts: scenario.delayMinutes
      ? [{ id: `delay-${scenario.id}`, type: "delay", text: `RJX 765 is delayed by ${scenario.delayMinutes} min.` }]
      : [],
  };
}
