import Card from "../../components/common/Card.jsx";
import StationMap from "./components/StationMap.jsx";
import DestinationSelector from "./components/DestinationSelector.jsx";
import RouteDetails from "./components/RouteDetails.jsx";
import { useNavigation } from "./hooks/useNavigation.js";
import { useJourney } from "../../app/providers/JourneyProvider.jsx";

export default function NavigationPage() {
  const nav = useNavigation();
  const { graph, status, conditions } = useJourney();

  return (
    <>
      <Card title="Where to?">
        <DestinationSelector destinations={nav.destinations} value={nav.destination.id} onChange={nav.selectDestination} />
      </Card>

      <Card title="Station map (illustrative)">
        <StationMap
          graph={graph}
          route={nav.selected?.route}
          marker={nav.marker}
          pulse={status.pulseSpeed}
          elevatorAvailable={conditions.elevatorAvailable}
          destinationNodeId={nav.destination.nodeId}
        />
        <p className="muted legend">
          Solid: walkway · Dotted: stairs · Dashed: escalator · Blue: ramp
          {!conditions.elevatorAvailable && " · Red: elevator out of service"}
        </p>
      </Card>

      <RouteDetails nav={nav} urgency={status.urgency} guidance={status.guidance} unreachable={status.unreachable} />
    </>
  );
}
