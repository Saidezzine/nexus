import { useMemo, useState } from "react";
import { useJourney } from "../../../app/providers/JourneyProvider.jsx";
import { alternativeRoutes, describeRoute, pointAlongRoute } from "../../../engines/routing/routeOptimizer.js";
import { evaluateJourney } from "../../../engines/urgency/urgencyEngine.js";

/** Navigation state for the screen. All routing and timing decisions come from the engines. */
export function useNavigation() {
  const { graph, journey, conditions, timeToDeparture, safetyAllowance, recommendations } = useJourney();
  const { station, train } = journey;

  const [destinationId, setDestinationId] = useState("platform");
  const [routeId, setRouteId] = useState(null);
  const [progress, setProgress] = useState(0); // prototype: simulated walking progress, 0 to 1

  const destinations = useMemo(
    () => [
      { id: "platform", label: `Platform ${train.platform}`, nodeId: station.platformNode },
      ...Object.values(graph.nodes)
        .filter((node) => node.destination)
        .map((node) => ({ id: node.id, label: node.label, nodeId: node.id })),
    ],
    [graph, train.platform, station.platformNode]
  );
  const destination = destinations.find((d) => d.id === destinationId) ?? destinations[0];

  const { speedFactor, congestion, stepFree, elevatorAvailable } = conditions;
  const blocked = (conditions.blockedEdges ?? []).join(",");
  const alternatives = useMemo(
    () => alternativeRoutes(graph, station.positionNode, destination.nodeId, conditions),
    // conditions is rebuilt every tick, so depend on its values
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [graph, station.positionNode, destination.nodeId, speedFactor, congestion, stepFree, elevatorAvailable, blocked]
  );

  const isPlatform = destination.id === "platform";
  const options = alternatives.map((a) => ({
    ...a,
    check: isPlatform
      ? evaluateJourney({ timeToDeparture, walkingTime: a.route.minutes, safetyAllowance })
      : null,
  }));
  const selected = options.find((o) => o.id === routeId) ?? options[0] ?? null;

  const steps = selected ? describeRoute(selected.route, graph) : [];
  const marker = selected ? pointAlongRoute(selected.route, graph, progress) : null;
  const remaining = selected
    ? { distanceM: selected.route.distanceM * (1 - progress), minutes: selected.route.minutes * (1 - progress) }
    : null;
  const placeAdvice = !isPlatform ? recommendations.find((r) => r.place.nodeId === destination.nodeId) ?? null : null;

  return {
    destinations,
    destination,
    options,
    selected,
    steps,
    marker,
    remaining,
    progress,
    placeAdvice,
    selectDestination: (id) => {
      setDestinationId(id);
      setRouteId(null);
      setProgress(0);
    },
    selectRoute: (id) => {
      setRouteId(id);
      setProgress(0);
    },
    setProgress,
  };
}
