import RouteOverlay from "./RouteOverlay.jsx";

// Illustrative schematic drawn from the station graph. Not real positioning.
export default function StationMap({ graph, route, marker, pulse, elevatorAvailable, destinationNodeId }) {
  const nodes = graph.nodes;
  return (
    <svg viewBox="0 0 340 250" className="map" role="img" aria-label="Illustrative station map with the selected route">
      <rect x="4" y="22" width="212" height="224" rx="10" className="map-level" />
      <rect x="222" y="22" width="114" height="224" rx="10" className="map-level" />
      <text x="12" y="16" className="map-label">Level 0 · Concourse</text>
      <text x="230" y="16" className="map-label">Level 1 · Platforms</text>

      {graph.edges.map((e) => {
        const a = nodes[e.a];
        const b = nodes[e.b];
        const closed = e.kind === "elevator" && !elevatorAvailable;
        return (
          <line key={e.id} x1={a.x} y1={a.y} x2={b.x} y2={b.y} className={`edge edge-${e.kind}${closed ? " edge-blocked" : ""}`} />
        );
      })}

      {route?.found && <RouteOverlay route={route} graph={graph} pulse={pulse} />}

      {Object.values(nodes).map((node) => {
        const isDest = node.id === destinationNodeId;
        if (node.type === "platform") {
          return (
            <g key={node.id} className={isDest ? "is-dest" : ""}>
              <rect x={node.x - 18} y={node.y - 11} width="36" height="22" rx="5" className="platform-rect" />
              <text x={node.x} y={node.y + 3} textAnchor="middle" className="map-label">{node.short}</text>
            </g>
          );
        }
        return (
          <g key={node.id}>
            {isDest && <circle cx={node.x} cy={node.y} r="11" className="map-dest-ring" />}
            <circle cx={node.x} cy={node.y} r={node.landmark ? 6 : 3} className={node.landmark ? "map-place" : "map-dot"} />
            {node.landmark && (
              <text x={node.x} y={node.y + 18} textAnchor="middle" className="map-label">{node.label}</text>
            )}
          </g>
        );
      })}

      {marker && <circle cx={marker.x} cy={marker.y} r="6" className="map-you" />}
    </svg>
  );
}
