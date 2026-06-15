const RecentActivity = ({ expenses, logs }) => {
  const hasLogs = logs && logs.length > 0;
  
  const displayItems = hasLogs 
    ? logs.slice(0, 6) 
    : [...expenses]
        .sort((a, b) => new Date(b.createdAt || b.date) - new Date(a.createdAt || a.date))
        .slice(0, 6);

  const getTimeAgo = (dateStr) => {
    const now = new Date();
    const d = new Date(dateStr);
    const diffMs = now - d;
    const diffMin = Math.floor(diffMs / 60000);
    const diffHr = Math.floor(diffMin / 60);
    const diffDays = Math.floor(diffHr / 24);

    if (diffMin < 1) return 'Just now';
    if (diffMin < 60) return `${diffMin}m ago`;
    if (diffHr < 24) return `${diffHr}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  };

  const getLogMessage = (item) => {
    if (!hasLogs) {
      return `Added expense "${item.title}" — ₹${item.amount.toLocaleString('en-IN')}`;
    }

    switch (item.action) {
      case 'expense_created':
        return `Created expense "${item.payload?.title || 'Unknown'}" — ₹${(item.payload?.amount || 0).toLocaleString('en-IN')}`;
      case 'expense_deleted':
        return `Deleted expense "${item.payload?.title || 'Unknown'}"`;
      case 'income_updated':
        return `Updated monthly income to ₹${(item.payload?.income || 0).toLocaleString('en-IN')}`;
      case 'semantic_search':
        return `Searched for "${item.payload?.query || ''}"`;
      default: {
        const cleanAction = (item.action || 'activity_logged').replace(/_/g, ' ');
        const detailsStr = item.payload && typeof item.payload === 'object' && item.payload.title 
          ? ` "${item.payload.title}"` 
          : '';
        return `${cleanAction.charAt(0).toUpperCase() + cleanAction.slice(1)}${detailsStr}`;
      }
    }
  };

  return (
    <div className="glass-card" id="recent-activity">
      <div className="glass-card-header">
        <h3 className="glass-card-title">
          <span className="icon">🕐</span> {hasLogs ? 'User History Log (DB)' : 'Recent Activity'}
        </h3>
        <span className="glass-card-badge">{displayItems.length} items</span>
      </div>

      {displayItems.length === 0 ? (
        <div className="empty-state" style={{ padding: '24px 16px' }}>
          <span className="empty-state-icon" style={{ fontSize: '2rem' }}>🔔</span>
          <p style={{ fontSize: '0.82rem' }}>Your history logs will appear here</p>
        </div>
      ) : (
        <div className="activity-list">
          {displayItems.map((item) => (
            <div className="activity-item" key={item._id || item.id}>
              <div className={`activity-dot ${hasLogs ? 'history' : 'expense'}`} style={{
                backgroundColor: hasLogs ? 'var(--accent)' : '#eb5e55'
              }}></div>
              <div className="activity-text" style={{ fontSize: "0.85rem", color: "var(--text-primary)" }}>
                {getLogMessage(item)}
              </div>
              <div className="activity-time" style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>
                {getTimeAgo(item.createdAt || item.date)}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default RecentActivity;
