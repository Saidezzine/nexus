// Simulated activity places. nodeId links each one to the station graph; queue is minutes at normal crowding.
// Facilities such as elevators live in the graph only, they are not activities.
export const mockPlaces = [
  { id: "cafe", kind: "activity", name: "Station Café", type: "coffee", nodeId: "cafe", queue: 2 },
  { id: "toilet", kind: "activity", name: "Restrooms", type: "toilet", nodeId: "toilet", queue: 1 },
  { id: "shop", kind: "activity", name: "Kiosk", type: "shop", nodeId: "kiosk", queue: 1 },
];
