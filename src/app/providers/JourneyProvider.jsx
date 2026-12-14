import { createContext, useContext, useMemo, useState } from "react";
import { createJourneyFromScenario } from "../../data/mockJourneys.js";
import { mockPlaces } from "../../data/mockPlaces.js";
import { linzHbf } from "../../data/mockStations.js";
import { scenarios, defaultScenarioId } from "../../data/scenarios.js";
import { useCountdown } from "../../hooks/useCountdown.js";
import { useSession } from "./SessionProvider.jsx";
import { evaluateSnapshot } from "../../engines/decision/decisionEngine.js";

const JourneyContext = createContext(null);
const findScenario = (id) => scenarios.find((s) => s.id === id) ?? scenarios[0];

// The provider only feeds a snapshot to the decision engine and exposes the result.
// No railway decisions are calculated in React components.
export function JourneyProvider({ children }) {
  const { settings, update } = useSession();
  const [journey, setJourney] = useState(() => createJourneyFromScenario(findScenario(defaultScenarioId)));
  const secondsLeft = useCountdown(journey.train.departureAt + journey.train.delayMinutes * 60_000);
  const timeToDeparture = secondsLeft / 60;

  const decision = useMemo(
    () =>
      evaluateSnapshot({
        timeToDeparture,
        graph: linzHbf,
        station: journey.station,
        passenger: { walkingSpeed: settings.walkingSpeed, stepFree: settings.stepFree },
        places: mockPlaces,
      }),
    [timeToDeparture, journey.station, settings.walkingSpeed, settings.stepFree]
  );

  const setScenario = (id) => {
    const s = findScenario(id);
    update(s.passenger); // scenario passenger preferences become the session preferences
    setJourney(createJourneyFromScenario(s));
  };

  // Simple platform-change simulation: the route is recomputed from the graph automatically.
  // A proper rescue engine comes later.
  const simulatePlatformChange = () =>
    setJourney((j) => ({
      ...j,
      train: { ...j.train, platform: "9" },
      station: { ...j.station, platformNode: "platform_9" },
      alerts: [
        { id: Date.now(), type: "platform", text: `Platform changed from ${j.train.platform} to 9. The route and walking time were recalculated.` },
        ...j.alerts,
      ],
    }));

  const value = {
    journey,
    graph: linzHbf,
    secondsLeft,
    timeToDeparture,
    route: decision.route,
    conditions: decision.conditions,
    walk: decision.walk,
    walkingTime: decision.walk.minutes,
    safetyAllowance: decision.safetyAllowance,
    status: decision.status,
    recommendations: decision.recommendations,
    nearestElevator: decision.nearestElevator,
    places: mockPlaces,
    scenarios,
    scenarioId: journey.scenarioId,
    setScenario,
    simulatePlatformChange,
  };

  return <JourneyContext.Provider value={value}>{children}</JourneyContext.Provider>;
}

export const useJourney = () => useContext(JourneyContext);
