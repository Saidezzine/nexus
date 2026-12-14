export default function Badge({ tone = "calm", children }) {
  return <span className={`badge badge-${tone}`}>{children}</span>;
}
