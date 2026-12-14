import Card from "../../components/common/Card.jsx";
import { useSession } from "../../app/providers/SessionProvider.jsx";

function Toggle({ label, checked, onChange, hint }) {
  return (
    <label className="toggle">
      <span>
        {label}
        {hint && <small className="muted"> {hint}</small>}
      </span>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
    </label>
  );
}

export default function ProfilePage() {
  const { settings, update, clear } = useSession();
  return (
    <>
      <Card title="Preferences">
        <label className="toggle">
          <span>Walking speed</span>
          <select value={settings.walkingSpeed} onChange={(e) => update({ walkingSpeed: Number(e.target.value) })}>
            <option value={1}>Normal</option>
            <option value={0.75}>Slower</option>
            <option value={0.5}>Much slower</option>
          </select>
        </label>
        <Toggle label="Step-free routes" checked={settings.stepFree} onChange={(v) => update({ stepFree: v })} />
        <Toggle label="Voice guidance" checked={settings.voiceGuidance} onChange={(v) => update({ voiceGuidance: v })} hint="(not in prototype)" />
      </Card>

      <Card title="Privacy">
        <Toggle label="Personalization" checked={settings.personalization} onChange={(v) => update({ personalization: v })} />
        <Toggle label="Temporary session" checked={settings.temporarySession} onChange={(v) => update({ temporarySession: v })} />
        <p className="muted">
          Used right now: your journey (train, platform, departure) and the settings on this screen. Nothing leaves this device in the prototype. Camera identification is not available.
        </p>
        <button className="btn small" onClick={clear}>Clear session data</button>
      </Card>

      <Card title="About NEXUS">
        <p className="muted">Prototype v0.1. Simulated data and provisional urgency thresholds.</p>
      </Card>
    </>
  );
}
