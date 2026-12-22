export function StatCard({ label, value, footnote, icon: Icon, variant = 'total', onClick }) {
  return (
    <button type="button" className="stat-card" onClick={onClick}>
      <div className="stat-card-top">
        <span className="stat-label">{label}</span>
        <span className={`stat-icon ${variant}`}>
          <Icon size={19} />
        </span>
      </div>
      <div className="stat-value">{value}</div>
      {footnote && <div className="stat-footnote">{footnote}</div>}
    </button>
  );
}
