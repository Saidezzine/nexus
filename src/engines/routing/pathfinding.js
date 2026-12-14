import { BASE_SPEED_M_PER_MIN, CONGESTION_MAX_SLOWDOWN, ELEVATOR_WAIT_MIN } from "../urgency/walkingTime.js";

// Pure Dijkstra over a station graph. Cost is walking time in minutes, so the
// "shortest" route is the fastest one for this passenger in the current conditions.

export const STAIRS_TIME_FACTOR = 1.4; // provisional prototype value
const STEP_FREE_KINDS = new Set(["walk", "elevator", "ramp"]);

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

const adjacencyCache = new WeakMap();
function adjacency(graph) {
  if (adjacencyCache.has(graph)) return adjacencyCache.get(graph);
  const adj = new Map(Object.keys(graph.nodes).map((id) => [id, []]));
  for (const edge of graph.edges) {
    adj.get(edge.a).push({ edge, to: edge.b });
    adj.get(edge.b).push({ edge, to: edge.a });
  }
  adjacencyCache.set(graph, adj);
  return adj;
}

/** Time to cross one edge, split so the UI can explain it. */
export function edgeCost(edge, { speedFactor = 1, congestion = 0 } = {}) {
  const base = edge.distanceM / (BASE_SPEED_M_PER_MIN * Math.max(speedFactor, 0.1));
  const congestionExtra = base * CONGESTION_MAX_SLOWDOWN * clamp(congestion, 0, 1);
  let transitionExtra = 0;
  if (edge.kind === "stairs") transitionExtra = base * (STAIRS_TIME_FACTOR - 1);
  if (edge.kind === "elevator") transitionExtra = ELEVATOR_WAIT_MIN;
  return { base, congestionExtra, transitionExtra, minutes: base + congestionExtra + transitionExtra };
}

function edgeAllowed(edge, c) {
  if (c.blockedEdges?.includes(edge.id)) return false;
  if (c.elevatorAvailable === false && edge.kind === "elevator") return false;
  if (c.stepFree && !STEP_FREE_KINDS.has(edge.kind)) return false;
  return true;
}

function nodeAllowed(node, c) {
  return !(c.elevatorAvailable === false && node.type === "elevator");
}

const notFound = (from, to) => ({
  found: false, from, to, nodeIds: [], segments: [], kinds: [],
  distanceM: 0, minutes: Infinity, base: 0, congestionExtra: 0, transitionExtra: 0, stepFree: false,
});

/**
 * @param {{nodes:Object, edges:Array}} graph
 * @param {string} from node id
 * @param {string} to node id
 * @param {{speedFactor?:number, congestion?:number, stepFree?:boolean, elevatorAvailable?:boolean, blockedEdges?:string[]}} conditions
 */
export function findRoute(graph, from, to, conditions = {}) {
  if (!graph.nodes[from] || !graph.nodes[to]) return notFound(from, to);
  const adj = adjacency(graph);
  const best = new Map([[from, 0]]);
  const prev = new Map();
  const visited = new Set();
  const queue = [{ id: from, cost: 0 }]; // the graph is small, a sorted array is plenty

  while (queue.length) {
    queue.sort((a, b) => a.cost - b.cost);
    const { id, cost } = queue.shift();
    if (visited.has(id)) continue;
    visited.add(id);
    if (id === to) break;
    for (const { edge, to: next } of adj.get(id)) {
      if (visited.has(next) || !edgeAllowed(edge, conditions) || !nodeAllowed(graph.nodes[next], conditions)) continue;
      const total = cost + edgeCost(edge, conditions).minutes;
      if (total < (best.get(next) ?? Infinity)) {
        best.set(next, total);
        prev.set(next, { from: id, edge });
        queue.push({ id: next, cost: total });
      }
    }
  }
  if (!visited.has(to)) return notFound(from, to);

  const segments = [];
  for (let id = to; id !== from; ) {
    const { from: p, edge } = prev.get(id);
    segments.unshift({ edge, from: p, to: id, cost: edgeCost(edge, conditions) });
    id = p;
  }
  const sum = (key) => segments.reduce((t, s) => t + s.cost[key], 0);
  return {
    found: true,
    from,
    to,
    nodeIds: [from, ...segments.map((s) => s.to)],
    segments,
    kinds: [...new Set(segments.map((s) => s.edge.kind))],
    distanceM: segments.reduce((t, s) => t + s.edge.distanceM, 0),
    minutes: sum("minutes"),
    base: sum("base"),
    congestionExtra: sum("congestionExtra"),
    transitionExtra: sum("transitionExtra"),
    stepFree: segments.every((s) => STEP_FREE_KINDS.has(s.edge.kind)),
  };
}
