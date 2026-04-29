function StatCard({ label, value, helper }) {
  return (
    <article className="card stat-card">
      <p className="card-label">{label}</p>
      <h3 className="card-value">{value}</h3>
      {helper ? <p className="card-helper">{helper}</p> : null}
    </article>
  );
}

export default StatCard;
