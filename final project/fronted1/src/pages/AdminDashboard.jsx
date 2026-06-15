import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import './AdminDashboard.css';

const CATEGORY_ICONS = {
  food: '🍔', transport: '🚗', shopping: '🛍️', entertainment: '🎬',
  health: '💊', education: '📚', bills: '📄', rent: '🏠',
  travel: '✈️', other: '📦',
};

const AdminDashboard = () => {
  const { currentUser, logout, getAllUsers, getUserExpenses, deleteUserExpense, clearUserExpenses, deleteUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [expensesByUser, setExpensesByUser] = useState({});
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedExpenses, setSelectedExpenses] = useState([]);
  const [confirmModal, setConfirmModal] = useState(null);
  const [error, setError] = useState(null);
  const [debugMsg, setDebugMsg] = useState("Initializing...");
  const [dark, setDark] = useState(() => {
    const saved = localStorage.getItem('expnic_theme');
    return saved === 'dark';
  });

  const refreshUsers = useCallback(async () => {
    try {
      setError(null);
      setDebugMsg("Refreshing...");
      const backendUsers = await getAllUsers();
      const entries = await Promise.all(
        backendUsers.map(async (user) => [user.id, await getUserExpenses(user.id)])
      );
      setUsers(backendUsers);
      setExpensesByUser(Object.fromEntries(entries));
      setDebugMsg(`Refreshed successfully: ${backendUsers.length} users`);
    } catch (err) {
      console.error("Failed to load admin users:", err);
      setError(err.message || "Failed to load users");
      setUsers([]);
      setDebugMsg(`Refresh error: ${err.message}`);
    }
  }, [getAllUsers, getUserExpenses]);

  useEffect(() => {
    let active = true;
    setError(null);
    setDebugMsg("Fetching users in useEffect...");
    getAllUsers()
      .then(async (backendUsers) => {
        setDebugMsg(`Loaded ${backendUsers.length} users. Loading expenses...`);
        const entries = await Promise.all(
          backendUsers.map(async (user) => {
            const exp = await getUserExpenses(user.id);
            return [user.id, exp];
          })
        );
        setDebugMsg(`Loaded ${backendUsers.length} users. Expenses loaded. Active=${active}`);
        if (active) {
          setUsers(backendUsers);
          setExpensesByUser(Object.fromEntries(entries));
        }
      })
      .catch((err) => {
        console.error("Failed to load admin users:", err);
        setDebugMsg(`Fetch error: ${err.message}`);
        if (active) {
          setError(err.message || "Failed to load users");
          setUsers([]);
        }
      });
    return () => {
      active = false;
    };
  }, [getAllUsers, getUserExpenses]);

  useEffect(() => {
    document.body.className = dark ? 'dark' : 'light';
    localStorage.setItem('expnic_theme', dark ? 'dark' : 'light');
  }, [dark]);

  /* Computed stats */
  const totalUsers = users.length;
  const allExpenses = Object.values(expensesByUser).flat();
  const totalTransactions = allExpenses.length;
  const totalAmountSpent = allExpenses.reduce((sum, e) => sum + e.amount, 0);
  const avgPerUser = totalUsers > 0 ? Math.round(totalAmountSpent / totalUsers) : 0;

  /* View user's expenses */
  const handleViewUser = async (user) => {
    setSelectedUser(user);
    const userExpenses = await getUserExpenses(user.id);
    setSelectedExpenses(userExpenses);
    setExpensesByUser(prev => ({ ...prev, [user.id]: userExpenses }));
  };

  /* Delete single expense */
  const handleDeleteExpense = async (userId, expenseId) => {
    await deleteUserExpense(userId, expenseId);
    setSelectedExpenses(prev => prev.filter(e => e.id !== expenseId));
    await refreshUsers();
  };

  /* Clear all expenses */
  const handleClearExpenses = (userId) => {
    setConfirmModal({
      title: '⚠️ Clear All Expenses',
      message: `This will permanently remove all expenses for this user. This action cannot be undone.`,
      onConfirm: async () => {
        await clearUserExpenses(userId);
        setSelectedExpenses([]);
        setConfirmModal(null);
        await refreshUsers();
      },
    });
  };

  /* Delete user account */
  const handleDeleteUser = (userId, username) => {
    setConfirmModal({
      title: '🗑️ Delete User Account',
      message: `Are you sure you want to permanently delete "${username}" and all their data? This action cannot be undone.`,
      onConfirm: async () => {
        await deleteUser(userId);
        if (selectedUser?.id === userId) {
          setSelectedUser(null);
          setSelectedExpenses([]);
        }
        setConfirmModal(null);
        await refreshUsers();
      },
    });
  };

  return (
    <div className="admin-page">
      {/* Admin Navbar */}
      <header className="admin-navbar">
        <div className="admin-navbar-brand">
          <div className="admin-navbar-logo">🛡️</div>
          <div>
            <h1>ExpNic <span className="admin-badge">ADMIN</span></h1>
            <div style={{ fontSize: '0.75rem', opacity: 0.7, color: 'var(--text-secondary)' }}>
              API: {import.meta.env.VITE_API_BASE_URL || "default: http://localhost:8000"} | 
              User: {currentUser ? `${currentUser.username} (${currentUser.role})` : 'None'} | 
              Token: {localStorage.getItem("expnic_token") ? `${localStorage.getItem("expnic_token").substring(0, 15)}...${localStorage.getItem("expnic_token").substring(localStorage.getItem("expnic_token").length - 15)}` : "Missing"}
            </div>
          </div>
        </div>

        <div className="admin-navbar-actions">
          <div className="admin-user-info">
            👤 {currentUser?.username}
          </div>
          <button
            className="admin-theme-btn"
            onClick={() => setDark(d => !d)}
            title="Toggle theme"
          >
            {dark ? '☀️' : '🌙'}
          </button>
          <button className="admin-logout-btn" onClick={logout}>
            🚪 Logout
          </button>
        </div>
      </header>

      <div className="admin-content">
        {/* Welcome */}
        <div className="admin-welcome">
          <h2>👋 Admin Dashboard</h2>
          <p>Manage users, view their expenses, and maintain the platform.</p>
        </div>

        {/* Stats Cards */}
        <div className="admin-stats">
          <div className="admin-stat-card">
            <div className="admin-stat-icon">👥</div>
            <div className="admin-stat-label">Total Users</div>
            <div className="admin-stat-value">{totalUsers}</div>
          </div>
          <div className="admin-stat-card">
            <div className="admin-stat-icon">📊</div>
            <div className="admin-stat-label">Total Transactions</div>
            <div className="admin-stat-value">{totalTransactions}</div>
          </div>
          <div className="admin-stat-card">
            <div className="admin-stat-icon">💸</div>
            <div className="admin-stat-label">Total Spent</div>
            <div className="admin-stat-value">₹{totalAmountSpent.toLocaleString('en-IN')}</div>
          </div>
          <div className="admin-stat-card">
            <div className="admin-stat-icon">📈</div>
            <div className="admin-stat-label">Avg per User</div>
            <div className="admin-stat-value">₹{avgPerUser.toLocaleString('en-IN')}</div>
          </div>
        </div>

        {/* User Detail View */}
        {selectedUser ? (
          <div className="admin-user-detail" id="user-detail-panel">
            <button className="detail-back-btn" onClick={() => { setSelectedUser(null); setSelectedExpenses([]); }}>
              ← Back to Users
            </button>

            <div className="detail-user-header">
              <div className="detail-user-avatar">
                {selectedUser.username.charAt(0).toUpperCase()}
              </div>
              <div className="detail-user-info">
                <h3>{selectedUser.username}'s Expenses</h3>
                <p>Joined {new Date(selectedUser.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} • {selectedExpenses.length} transactions • ₹{selectedExpenses.reduce((s, e) => s + e.amount, 0).toLocaleString('en-IN')} total</p>
              </div>
            </div>

            {selectedExpenses.length === 0 ? (
              <div className="admin-empty-state">
                <div className="empty-icon">📭</div>
                <p>This user has no expenses yet.</p>
              </div>
            ) : (
              <div className="detail-expense-list">
                {selectedExpenses.map(exp => (
                  <div className="detail-expense-item" key={exp.id}>
                    <div className="detail-expense-icon">
                      {CATEGORY_ICONS[exp.category] || '📦'}
                    </div>
                    <div className="detail-expense-info">
                      <div className="detail-expense-title">{exp.title}</div>
                      <div className="detail-expense-meta">
                        {exp.category || 'other'} • {new Date(exp.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                        {exp.note ? ` • ${exp.note}` : ''}
                      </div>
                    </div>
                    <div className="detail-expense-amount">-₹{exp.amount.toLocaleString('en-IN')}</div>
                    <button
                      className="detail-delete-btn"
                      onClick={() => handleDeleteExpense(selectedUser.id, exp.id)}
                      title="Delete this expense"
                    >
                      🗑️
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          /* Users Table */
          <div className="admin-users-card" id="users-table">
            <div className="admin-card-header">
              <h3 className="admin-card-title">
                <span>👥</span> Registered Users
              </h3>
              <span className="admin-card-badge">{totalUsers} users</span>
            </div>

            {error ? (
              <div className="admin-error-state" style={{ color: '#eb5e55', padding: '30px 20px', textAlign: 'center', background: 'rgba(235,94,85,0.06)', borderRadius: '16px', margin: '20px', border: '1px solid rgba(235,94,85,0.2)' }}>
                <div style={{ fontSize: '2.5rem', marginBottom: '10px' }}>⚠️</div>
                <h4 style={{ margin: '0 0 8px 0', color: '#eb5e55' }}>Failed to Load Users</h4>
                <p style={{ margin: '0 0 16px 0', fontSize: '0.9rem', opacity: 0.85 }}>{error}</p>
                <button onClick={refreshUsers} style={{ padding: '8px 20px', background: '#eb5e55', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>Retry Connection</button>
              </div>
            ) : users.length === 0 ? (
              <div className="admin-empty-state">
                <div className="empty-icon">👤</div>
                <p>No users have registered yet.</p>
                <div style={{ fontSize: '0.8rem', opacity: 0.5, marginTop: '20px' }}>
                  Debug Array: {JSON.stringify(users)}
                </div>
              </div>
            ) : (
              <div className="admin-table-wrapper">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>User</th>
                      <th>Transactions</th>
                      <th>Total Spent</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map(user => {
                      const userExp = expensesByUser[user.id] || [];
                      const userTotal = userExp.reduce((s, e) => s + e.amount, 0);
                      return (
                        <tr key={user.id}>
                          <td>
                            <div className="user-name-cell">
                              <div className="user-avatar">
                                {user.username.charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <div className="user-name">{user.username}</div>
                                <div className="user-join-date">
                                  Joined {new Date(user.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td>{userExp.length}</td>
                          <td>
                            <span className="user-expense-amount">
                              ₹{userTotal.toLocaleString('en-IN')}
                            </span>
                          </td>
                          <td>
                            <div className="admin-actions">
                              <button
                                className="admin-action-btn view"
                                onClick={() => handleViewUser(user)}
                              >
                                👁️ View
                              </button>
                              <button
                                className="admin-action-btn clear"
                                onClick={() => handleClearExpenses(user.id)}
                              >
                                🧹 Clear
                              </button>
                              <button
                                className="admin-action-btn delete"
                                onClick={() => handleDeleteUser(user.id, user.username)}
                              >
                                🗑️ Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Confirmation Modal */}
      {confirmModal && (
        <div className="admin-confirm-overlay" onClick={() => setConfirmModal(null)}>
          <div className="admin-confirm-card" onClick={e => e.stopPropagation()}>
            <h3>{confirmModal.title}</h3>
            <p>{confirmModal.message}</p>
            <div className="admin-confirm-actions">
              <button className="admin-confirm-cancel" onClick={() => setConfirmModal(null)}>
                Cancel
              </button>
              <button className="admin-confirm-danger" onClick={confirmModal.onConfirm}>
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
