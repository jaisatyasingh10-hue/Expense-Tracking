const QuickActions = ({ onExportCSV, onClearAll, onSetIncome, expenseCount }) => {
  return (
    <div className="glass-card" id="quick-actions">
      <div className="glass-card-header">
        <h3 className="glass-card-title">
          <span className="icon">⚡</span> Quick Actions
        </h3>
      </div>

      <div className="quick-actions">
        <button className="quick-action-btn" onClick={onSetIncome}>
          <div className="quick-action-icon" style={{ background: 'var(--green-bg)' }}>💰</div>
          <span className="quick-action-text">Set Income</span>
        </button>

        <button className="quick-action-btn" onClick={onExportCSV}>
          <div className="quick-action-icon" style={{ background: 'var(--blue-bg)' }}>📥</div>
          <span className="quick-action-text">Export CSV</span>
        </button>

        <button className="quick-action-btn" onClick={onClearAll} disabled={expenseCount === 0}>
          <div className="quick-action-icon" style={{ background: 'var(--red-bg)' }}>🗑️</div>
          <span className="quick-action-text">Clear All</span>
        </button>

        <button className="quick-action-btn" onClick={() => window.print()}>
          <div className="quick-action-icon" style={{ background: 'var(--pink-bg)' }}>🖨️</div>
          <span className="quick-action-text">Print Report</span>
        </button>
      </div>
    </div>
  );
};

export default QuickActions;
