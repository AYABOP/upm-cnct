export default function StatCard({ label, value, tone = "blue" }) {
  return (
    <article className={`stat-card stat-${tone}`}>
      <span className="stat-label">{label}</span>
      <strong>{value}</strong>
      <small>Vue synthese</small>
    </article>
  );
}
