import { useState } from "react";

const MonthlyOverview = ({ expenses }) => {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const currentMonth = new Date().getMonth();

  const monthlyTotals = months.map((_, i) => {
    return expenses
      .filter(e => new Date(e.date).getMonth() === i)
      .reduce((a, b) => a + b.amount, 0);
  });

  const maxVal = Math.max(...monthlyTotals, 1);

  const [hoveredMonth, setHoveredMonth] = useState(null);

  return (
    <div className="glass-card" id="monthly-overview">
      <div className="glass-card-header">
        <h3 className="glass-card-title">
          <span className="icon">📅</span> Monthly Overview
        </h3>
        <span className="glass-card-badge">{new Date().getFullYear()}</span>
      </div>

      {hoveredMonth !== null && (
        <div style={{
          textAlign: 'center',
          fontSize: '0.82rem',
          color: 'var(--text-secondary)',
          marginBottom: 8
        }}>
          <strong>{months[hoveredMonth]}</strong>: ₹{monthlyTotals[hoveredMonth].toLocaleString('en-IN')}
        </div>
      )}

      <div className="monthly-overview-bar">
        {monthlyTotals.map((val, i) => (
          <div
            key={i}
            className={`month-bar ${i === currentMonth ? 'current' : ''}`}
            style={{ height: `${Math.max((val / maxVal) * 100, 5)}%` }}
            onMouseEnter={() => setHoveredMonth(i)}
            onMouseLeave={() => setHoveredMonth(null)}
            title={`${months[i]}: ₹${val.toLocaleString('en-IN')}`}
          ></div>
        ))}
      </div>

      <div className="month-labels">
        {months.map((m, i) => (
          <span key={i} style={{ fontWeight: i === currentMonth ? 700 : 400 }}>
            {m}
          </span>
        ))}
      </div>
    </div>
  );
};

export default MonthlyOverview;
