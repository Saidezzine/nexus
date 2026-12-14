import { useJourney } from "../../app/providers/JourneyProvider.jsx";

export default function Header() {
  const { journey } = useJourney();
  return (
    <header className="header">
      <div className="logo">NEXUS</div>
      <button className="icon-btn" aria-label={`Notifications (${journey.alerts.length})`}>
        🔔{journey.alerts.length > 0 && <span className="dot" />}
      </button>
    </header>
  );
}
