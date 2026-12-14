import Card from "../../../components/common/Card.jsx";
import Badge from "../../../components/common/Badge.jsx";
import { formatClock } from "../../../utils/time.js";

const STEP_ICON = { walk: "🚶", escalator: "↗️", stairs: "🪜", elevator: "🛗", ramp: "♿" };

export default function RouteDetails({ nav, urgency, guidance, unreachable }) {
  const { options, selected, steps, remaining, progress, placeAdvice, destination, selectRoute, setProgress } = nav;

  if (!selected) {
    return (
      <Card title="Route guidance" className="urgency urgency-critical">
        <p>No route to {destination.label} was found with your current settings.</p>
        <p className="muted">
          {destination.id === "platform" || unreachable
            ? "Ask station staff for help."
            : "The elevator may be out of service."}
        </p>
      </Card>
    );
  }

  const { route } = selected;
  const onPlatform = destination.id === "platform";

  return (
    <>
      <Card title="Route guidance" className={onPlatform ? `urgency urgency-${urgency}` : ""}>
        {options.length > 1 && (
          <div className="quick" role="group" aria-label="Route options">
            {options.map((o) => (
              <button
                key={o.id}
                className={`chip${o.id === selected.id ? " chip-active" : ""}`}
                aria-pressed={o.id === selected.id}
                onClick={() => selectRoute(o.id)}
              >
                {o.label} · {Math.max(1, Math.round(o.route.minutes))} min
                {o.check && ` · ${o.check.urgency}`}
              </button>
            ))}
          </div>
        )}
        <p>
          <strong>To {destination.label}</strong> · {Math.round(remaining.distanceM)} m left · about{" "}
          {Math.max(0, Math.round(remaining.minutes))} min
        </p>
        <p className="muted">Estimated arrival {formatClock(Date.now() + remaining.minutes * 60_000)}</p>
        {selected.check && (
          <p>
            <Badge tone={selected.check.urgency}>{selected.check.urgency.toUpperCase()}</Badge>{" "}
            <span className="muted">{guidance}</span>
          </p>
        )}
        {placeAdvice && <p className="muted">{placeAdvice.reason}</p>}
      </Card>

      <Card title="Directions">
        <ol className="steps">
          {steps.map((s, i) => (
            <li key={i}>
              <span aria-hidden>{STEP_ICON[s.kind]}</span> {s.text}
              <span className="muted"> · {Math.max(1, Math.round(s.minutes))} min</span>
            </li>
          ))}
        </ol>
        <label className="progress">
          <span className="muted">Simulate walking (prototype)</span>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={progress}
            onChange={(e) => setProgress(Number(e.target.value))}
            aria-label="Simulated walking progress"
          />
        </label>
        <p className="muted">Route length {Math.round(route.distanceM)} m. Illustrative map, no real positioning yet.</p>
      </Card>
    </>
  );
}
