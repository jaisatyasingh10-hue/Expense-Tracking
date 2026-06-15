const Navbar = ({ toggleTheme, dark, username, onLogout }) => {
  const today = new Date();
  const dateStr = today.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });

  return (
    <header className="navbar" id="navbar">
      <div className="navbar-brand">
        <div className="navbar-logo">💰</div>
        <div>
          <h1>ExpNic <span>PRO</span></h1>
        </div>
      </div>

      <div className="navbar-actions">
        <div className="navbar-date">📅 {dateStr}</div>

        {username && (
          <div className="navbar-user-pill" id="navbar-user-pill">
            <span className="navbar-user-avatar">
              {username.charAt(0).toUpperCase()}
            </span>
            <span className="navbar-user-name">{username}</span>
          </div>
        )}

        <button
          className="theme-btn"
          id="theme-toggle"
          onClick={toggleTheme}
          title="Toggle theme"
        >
          {dark ? '☀️' : '🌙'}
        </button>

        {onLogout && (
          <button
            className="navbar-logout-btn"
            id="navbar-logout"
            onClick={onLogout}
            title="Logout"
          >
            🚪
          </button>
        )}
      </div>
    </header>
  );
};

export default Navbar;
