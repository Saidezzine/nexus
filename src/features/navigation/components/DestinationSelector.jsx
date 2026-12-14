export default function DestinationSelector({ destinations, value, onChange }) {
  return (
    <div className="quick" role="group" aria-label="Destination">
      {destinations.map((d) => (
        <button
          key={d.id}
          className={`chip${d.id === value ? " chip-active" : ""}`}
          aria-pressed={d.id === value}
          onClick={() => onChange(d.id)}
        >
          {d.label}
        </button>
      ))}
    </div>
  );
}
