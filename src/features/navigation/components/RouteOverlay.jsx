/** Animated path. Green and slow when calm, faster when tight, red when critical. */
export default function RouteOverlay({ route, graph, pulse }) {
  const points = route.nodeIds.map((id) => `${graph.nodes[id].x},${graph.nodes[id].y}`).join(" ");
  return <polyline points={points} className={`route route-${pulse}`} fill="none" />;
}
