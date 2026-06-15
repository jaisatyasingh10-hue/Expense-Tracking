const SpendingRing = ({ expenses, income }) => {
  const totalSpent = expenses.reduce((a, b) => a + b.amount, 0);
  const percent = income > 0 ? Math.min((totalSpent / income) * 100, 100) : 0;
  const remaining = Math.max(income - totalSpent, 0);

  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percent / 100) * circumference;

  return (
    <div className="glass-card" id="spending-ring">
      <div className="glass-card-header">
        <h3 className="glass-card-title">
          <span className="icon">🎯</span> Spending Overview
        </h3>
      </div>

      <div className="spending-ring-container">
        <div className="spending-ring">
          <svg viewBox="0 0 140 140">
            <defs>
              <linearGradient id="ringGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#6c5ce7" />
                <stop offset="100%" stopColor="#a29bfe" />
              </linearGradient>
            </defs>
            <circle
              className="spending-ring-bg"
              cx="70" cy="70" r={radius}
            />
            <circle
              className="spending-ring-fill"
              cx="70" cy="70" r={radius}
              strokeDasharray={circumference}
              strokeDashoffset={offset}
            />
          </svg>
          <div className="spending-ring-center">
            <div className="spending-ring-percent">{percent.toFixed(0)}%</div>
            <div className="spending-ring-label">spent</div>
          </div>
        </div>

        <div className="spending-ring-legend">
          <div className="legend-item">
            <div className="legend-dot" style={{ background: '#6c5ce7' }}></div>
            Spent: ₹{totalSpent.toLocaleString('en-IN')}
          </div>
          <div className="legend-item">
            <div className="legend-dot" style={{ background: 'var(--bg-tertiary)' }}></div>
            Left: ₹{remaining.toLocaleString('en-IN')}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SpendingRing;
