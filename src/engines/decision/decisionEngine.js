import { evaluateJourney, safetyAllowanceFor } from "../urgency/urgencyEngine.js";
import { recommendActivities } from "../recommendation/recommendationEngine.js";
import { findRoute } from "../routing/pathfinding.js";
import { nearestFacility, routeNotes } from "../routing/routeOptimizer.js";

/** Everything the router needs to know about the passenger and the station right now. */
export function buildConditions(station, passenger = {}) {
  return {
    speedFactor: passenger.walkingSpeed ?? 1,
    congestion: station.congestion ?? 0,
    stepFree: passenger.stepFree ?? false,
    elevatorAvailable: station.elevatorAvailable ?? true,
    blockedEdges: station.blockedEdges ?? [],
  };
}

/**
 * Single entry point for every passenger decision. Pure: the React app, tests,
 * and future glasses/Unity clients all call this with a plain snapshot.
 *
 * @param {{
 *   timeToDeparture:number,
 *   graph:{nodes:Object, edges:Array},
 *   station:{positionNode:string, platformNode:string, congestion?:number, elevatorAvailable?:boolean, blockedEdges?:string[]},
 *   passenger:{walkingSpeed?:number, stepFree?:boolean},
 *   places:{id:string, nodeId:string, queue:number}[]
 * }} snapshot
 */
export function evaluateSnapshot({ timeToDeparture, graph, station, passenger = {}, places = [] }) {
  const conditions = buildConditions(station, passenger);
  const safetyAllowance = safetyAllowanceFor({ congestion: conditions.congestion, stepFree: conditions.stepFree });
  const route = findRoute(graph, station.positionNode, station.platformNode, conditions);

  if (!route.found) {
    return {
      route,
      conditions,
      safetyAllowance,
      walk: { minutes: 0, base: 0, congestionExtra: 0, transitionExtra: 0, distanceM: 0, notes: ["No route found with your current settings"] },
      status: {
        buffer: 0,
        urgency: "critical",
        guidance: "No route to your platform was found with your current settings. Ask station staff for help.",
        pulseSpeed: "alert",
        unreachable: true,
      },
      recommendations: [],
      nearestElevator: null,
    };
  }

  const walk = {
    minutes: route.minutes,
    base: route.base,
    congestionExtra: route.congestionExtra,
    transitionExtra: route.transitionExtra,
    distanceM: route.distanceM,
    notes: routeNotes(route, conditions),
  };
  const status = evaluateJourney({ timeToDeparture, walkingTime: walk.minutes, safetyAllowance });

  // Activity legs come from the graph: to the place, and back to where the passenger was.
  const reachable = [];
  for (const place of places) {
    const leg = findRoute(graph, station.positionNode, place.nodeId, conditions);
    if (leg.found) reachable.push({ ...place, walkTo: leg.minutes, walkBack: leg.minutes });
  }
  const recommendations = recommendActivities(
    { timeToDeparture, walkingTime: walk.minutes, safetyAllowance },
    reachable,
    { speedFactor: conditions.speedFactor, congestion: conditions.congestion }
  );

  const nearestElevator = nearestFacility(graph, station.positionNode, "elevator", conditions);
  return { route, conditions, safetyAllowance, walk, status, recommendations, nearestElevator };
}
