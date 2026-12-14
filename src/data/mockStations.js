// Illustrative station graph (Linz Hbf style). Not survey data: Phase 4+ replaces it with real maps.
// Routing uses distanceM and kind. x / y / level are only for the schematic SVG and for turn-by-turn text.

const n = (id, type, label, x, y, level, extra = {}) => ({ id, type, label, x, y, level, ...extra });

const nodeList = [
  // Level 0: concourse
  n("entrance", "entrance", "Entrance", 28, 215, 0, { landmark: true }),
  n("cafe", "place", "Station Café", 28, 170, 0, { landmark: true, destination: true }),
  n("kiosk", "place", "Kiosk", 75, 175, 0, { landmark: true, destination: true }),
  n("toilet", "place", "Restrooms", 75, 225, 0, { landmark: true, destination: true }),
  n("hall", "hall", "Concourse hall", 100, 130, 0),
  n("junction", "junction", "Junction", 165, 130, 0),
  n("esc_bottom", "transition", "Escalator", 140, 60, 0),
  n("stairs_bottom", "transition", "Stairs", 170, 85, 0),
  n("lift_bottom", "elevator", "Elevator", 200, 110, 0, { landmark: true, destination: true }),
  n("ramp_bottom", "transition", "Ramp", 195, 165, 0),
  // Level 1: platforms
  n("esc_top", "transition", "Upper level", 250, 60, 1),
  n("stairs_top", "transition", "Upper level", 250, 85, 1),
  n("lift_top", "elevator", "Elevator (upper)", 250, 110, 1),
  n("ramp_top", "transition", "Upper level", 250, 150, 1),
  n("landing", "hall", "Platform concourse", 285, 105, 1),
  n("platform_4", "platform", "Platform 4", 318, 40, 1, { landmark: true, short: "Pl. 4" }),
  n("platform_9", "platform", "Platform 9", 318, 190, 1, { landmark: true, short: "Pl. 9" }),
];

// kind: walk | escalator | stairs | elevator | ramp. Only walk, elevator and ramp are step-free.
const edges = [
  { id: "e1", a: "entrance", b: "hall", distanceM: 100, kind: "walk" },
  { id: "e2", a: "hall", b: "junction", distanceM: 60, kind: "walk" },
  { id: "e3", a: "entrance", b: "cafe", distanceM: 30, kind: "walk" },
  { id: "e4", a: "entrance", b: "kiosk", distanceM: 55, kind: "walk" },
  { id: "e5", a: "entrance", b: "toilet", distanceM: 40, kind: "walk" },
  { id: "e6", a: "junction", b: "esc_bottom", distanceM: 20, kind: "walk" },
  { id: "e7", a: "esc_bottom", b: "esc_top", distanceM: 25, kind: "escalator" },
  { id: "e8", a: "esc_top", b: "landing", distanceM: 10, kind: "walk" },
  { id: "e9", a: "junction", b: "stairs_bottom", distanceM: 20, kind: "walk" },
  { id: "e10", a: "stairs_bottom", b: "stairs_top", distanceM: 20, kind: "stairs" },
  { id: "e11", a: "stairs_top", b: "landing", distanceM: 10, kind: "walk" },
  { id: "e12", a: "junction", b: "lift_bottom", distanceM: 30, kind: "walk" },
  { id: "e13", a: "lift_bottom", b: "lift_top", distanceM: 10, kind: "elevator" },
  { id: "e14", a: "lift_top", b: "landing", distanceM: 10, kind: "walk" },
  { id: "e15", a: "junction", b: "ramp_bottom", distanceM: 20, kind: "walk" },
  { id: "e16", a: "ramp_bottom", b: "ramp_top", distanceM: 160, kind: "ramp" },
  { id: "e17", a: "ramp_top", b: "landing", distanceM: 15, kind: "walk" },
  { id: "e18", a: "landing", b: "platform_4", distanceM: 65, kind: "walk" },
  { id: "e19", a: "landing", b: "platform_9", distanceM: 305, kind: "walk" },
];

export const linzHbf = {
  id: "linz-hbf",
  name: "Linz Hauptbahnhof",
  nodes: Object.fromEntries(nodeList.map((node) => [node.id, node])),
  edges,
};
