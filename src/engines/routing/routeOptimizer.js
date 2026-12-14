import { findRoute } from "./pathfinding.js";

const routeKey = (r) => r.segments.map((s) => s.edge.id).join(">");

/** Fastest route and step-free route; merged when they are the same path. Passenger preference first. */
export function alternativeRoutes(graph, from, to, conditions = {}) {
  const fastest = findRoute(graph, from, to, { ...conditions, stepFree: false });
  const stepFree = findRoute(graph, from, to, { ...conditions, stepFree: true });
  const out = [];
  if (fastest.found && stepFree.found && routeKey(fastest) === routeKey(stepFree)) {
    out.push({ id: "fastest", label: "Fastest · step-free", route: fastest });
  } else {
    if (fastest.found) out.push({ id: "fastest", label: "Fastest", route: fastest });
    if (stepFree.found) out.push({ id: "step-free", label: "Step-free", route: stepFree });
  }
  if (conditions.stepFree) out.sort((a, b) => Number(b.route.stepFree) - Number(a.route.stepFree));
  return out;
}

/** Nearest node of a type (e.g. "elevator") by walking time, or null when none is reachable. */
export function nearestFacility(graph, from, type, conditions = {}) {
  let best = null;
  for (const [id, node] of Object.entries(graph.nodes)) {
    if (node.type !== type) continue;
    const r = findRoute(graph, from, id, conditions);
    if (r.found && (!best || r.minutes < best.minutes)) best = r;
  }
  return best;
}

const TRANSITION_TEXT = {
  escalator: (dir) => `Take the escalator ${dir}`,
  stairs: (dir) => `Take the stairs ${dir}`,
  elevator: (dir) => `Take the elevator ${dir}`,
  ramp: (dir) => `Follow the ramp ${dir}`,
};

/** Turn-by-turn steps. Consecutive walking edges are merged into one step. */
export function describeRoute(route, graph) {
  const steps = [];
  for (const seg of route.segments) {
    const kind = seg.edge.kind;
    const last = steps[steps.length - 1];
    if (kind === "walk" && last?.kind === "walk") {
      last.distanceM += seg.edge.distanceM;
      last.minutes += seg.cost.minutes;
      last.toNode = seg.to;
    } else {
      steps.push({ kind, distanceM: seg.edge.distanceM, minutes: seg.cost.minutes, toNode: seg.to, from: seg.from });
    }
  }
  return steps.map((s) => {
    const dir = graph.nodes[s.toNode].level >= graph.nodes[s.from ?? s.toNode].level ? "up" : "down";
    const text = s.kind === "walk"
      ? `Walk ${Math.round(s.distanceM)} m to ${graph.nodes[s.toNode].label}`
      : TRANSITION_TEXT[s.kind](dir);
    return { kind: s.kind, text, distanceM: s.distanceM, minutes: s.minutes };
  });
}

/** Position on the schematic after covering `fraction` (0 to 1) of the route's walking time. */
export function pointAlongRoute(route, graph, fraction) {
  if (!route.found || route.segments.length === 0) return null;
  const f = Math.min(1, Math.max(0, fraction));
  const first = graph.nodes[route.nodeIds[0]];
  const last = graph.nodes[route.nodeIds[route.nodeIds.length - 1]];
  if (f <= 0) return { x: first.x, y: first.y };
  if (f >= 1) return { x: last.x, y: last.y }; // exact endpoints, no float drift
  let remaining = f * route.minutes;
  for (const seg of route.segments) {
    const a = graph.nodes[seg.from];
    const b = graph.nodes[seg.to];
    if (remaining <= seg.cost.minutes || seg === route.segments[route.segments.length - 1]) {
      const t = seg.cost.minutes === 0 ? 1 : Math.min(1, remaining / seg.cost.minutes);
      return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
    }
    remaining -= seg.cost.minutes;
  }
  return null;
}

/** Plain-language notes that explain why a route takes as long as it does. */
export function routeNotes(route, c = {}) {
  const notes = [];
  const kinds = new Set(route.kinds);
  if (kinds.has("elevator")) notes.push("Includes waiting for the elevator");
  if (c.stepFree && c.elevatorAvailable === false && kinds.has("ramp")) {
    notes.push("Elevator out of service: using the longer ramp route");
  }
  if (kinds.has("stairs")) notes.push("Route includes stairs");
  if ((c.congestion ?? 0) > 0.6) notes.push("Station is crowded");
  if ((c.speedFactor ?? 1) < 1) notes.push("Adjusted to your walking speed");
  return notes;
}
