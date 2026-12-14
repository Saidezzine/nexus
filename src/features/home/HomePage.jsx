import { Link } from "react-router-dom";
import Card from "../../components/common/Card.jsx";
import Badge from "../../components/common/Badge.jsx";
import { useJourney } from "../../app/providers/JourneyProvider.jsx";
import { useSession } from "../../app/providers/SessionProvider.jsx";
import { formatCountdown } from "../../utils/time.js";

const VERDICT_LABEL = { go: "Good to go", quick: "Quick stop", risky: "Risky", skip: "Skip" };
const VERDICT_TONE = { go: "calm", quick: "calm", risky: "tight", skip: "critical" };

export default function HomePage() {
  const { journey, secondsLeft, walk, walkingTime, safetyAllowance, status, recommendations, scenarios, scenarioId, setScenario, simulatePlatformChange } = useJourney();
  const { settings } = useSession();
  const { train, station, alerts, passenger } = journey;
  const scenario = scenarios.find((s) => s.id === scenarioId);

  return (
    <>
      <Card>
        <p className="muted">Welcome{settings.personalization ? `, ${passenger.name}` : ""}</p>
        <p>{station.name}</p>
      </Card>

      <Card title="Upcoming journey">
        <div className="journey-row">
          <div>
            <div className="big">{train.number}</div>
            <div className="muted">to {train.destination}</div>
          </div>
          <div className="right">
            <div className="big">Platform {train.platform}</div>
            <div className="muted">
              Departs {train.departureLabel}
              {train.delayMinutes > 0 && ` (+${train.delayMinutes} min)`}
            </div>
          </div>
        </div>
      </Card>

      <Card className={`urgency urgency-${status.urgency}`}>
        <div className="countdown" aria-live="polite">{formatCountdown(secondsLeft)}</div>
        <div className="muted">until departure · {Math.round(walkingTime)} min walk</div>
        <div className="row">
          <Badge tone={status.urgency}>{status.urgency.toUpperCase()}</Badge>
          <span>Buffer: {Math.floor(status.buffer)} min</span>
        </div>
        <p>{status.guidance}</p>
        <details className="why">
          <summary>Why {Math.round(walkingTime)} min?</summary>
          <ul>
            <li>Route of {Math.round(walk.distanceM)} m: {walk.base.toFixed(1)} min</li>
            {walk.congestionExtra > 0.05 && <li>Crowds: +{walk.congestionExtra.toFixed(1)} min</li>}
            {walk.transitionExtra > 0.05 && <li>Stairs and elevator waits: +{walk.transitionExtra.toFixed(1)} min</li>}
            <li>Safety allowance: {safetyAllowance} min</li>
            {walk.notes.map((n) => <li key={n}>{n}</li>)}
          </ul>
        </details>
        <Link className="btn" to="/navigation">Start navigation</Link>
      </Card>

      {alerts.length > 0 && (
        <Card title="Alerts">
          {alerts.map((a) => (
            <p key={a.id} className="alert">⚠️ {a.text}</p>
          ))}
        </Card>
      )}

      <Card title="Recommendations">
        {recommendations.map((r) => (
          <div key={r.place.id} className="rec">
            <div className="row">
              <strong>{r.place.name}</strong>
              <Badge tone={VERDICT_TONE[r.verdict]}>{VERDICT_LABEL[r.verdict]}</Badge>
            </div>
            <div className="muted">{r.reason}</div>
          </div>
        ))}
      </Card>

      <Card title="Passenger scenarios" className="dev">
        <select
          className="scenario-select"
          value={scenarioId}
          onChange={(e) => setScenario(e.target.value)}
          aria-label="Passenger scenario"
        >
          {scenarios.map((s) => (
            <option key={s.id} value={s.id}>{s.title}</option>
          ))}
        </select>
        <p className="muted">{scenario?.description}</p>
        <button className="btn small" onClick={simulatePlatformChange}>Simulate platform change</button>
        <p className="muted">Simulated data. Thresholds are provisional, not railway safety rules.</p>
      </Card>
    </>
  );
}
