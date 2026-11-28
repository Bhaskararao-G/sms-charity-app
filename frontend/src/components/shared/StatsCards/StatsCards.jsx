import "./StatsCards.css";

export default function StatsCards({ label, items }) {
  return (
    <section aria-label={label}>
      <dl className="dashboard-stat-cards">
        {items.map(({ label: name, value, icon: Icon, tone = "blue" }) => (
          <div className={`dashboard-stat-card${Icon ? " dashboard-stat-card--with-icon" : ""}`} key={name}>
            <dt>
              {Icon && <span className={`dashboard-stat-icon dashboard-stat-icon--${tone}`} aria-hidden="true"><Icon /></span>}
              {name}
            </dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
