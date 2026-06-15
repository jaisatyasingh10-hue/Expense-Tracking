import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import './LoginPage.css';

const LoginPage = () => {
  const { login, signup } = useAuth();
  const [mode, setMode] = useState('login'); // 'login' | 'signup'
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!username.trim() || !password.trim()) {
      setError('Please fill in all fields');
      return;
    }

    if (mode === 'signup' && password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);

    const result = mode === 'login'
      ? await login(username.trim(), password)
      : await signup(username.trim(), password);

    if (!result.success) {
      setError(result.message);
    }
    setLoading(false);
  };

  const switchMode = (newMode) => {
    setMode(newMode);
    setError('');
    setUsername('');
    setPassword('');
    setConfirmPassword('');
  };

  return (
    <div className="login-page">
      {/* Floating particles */}
      <div className="login-particles">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="login-particle" />
        ))}
      </div>

      <div className="login-card">
        {/* Brand */}
        <div className="login-brand">
          <div className="login-logo">💰</div>
          <h1>ExpNic PRO</h1>
          <p>{mode === 'login' ? 'Welcome back! Sign in to continue' : 'Create your account to get started'}</p>
        </div>

        {/* Mode Toggle */}
        <div className="login-mode-toggle">
          <button
            className={`mode-btn ${mode === 'login' ? 'active' : ''}`}
            onClick={() => switchMode('login')}
            type="button"
          >
            Sign In
          </button>
          <button
            className={`mode-btn ${mode === 'signup' ? 'active' : ''}`}
            onClick={() => switchMode('signup')}
            type="button"
          >
            Sign Up
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="login-error">
            <span>⚠️</span> {error}
          </div>
        )}

        {/* Form */}
        <form className="login-form" onSubmit={handleSubmit}>
          <div className="login-field">
            <input
              type="text"
              className="login-input"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              id="login-username"
            />
            <span className="login-field-icon">👤</span>
          </div>

          <div className="login-field">
            <input
              type="password"
              className="login-input"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              id="login-password"
            />
            <span className="login-field-icon">🔒</span>
          </div>

          {mode === 'signup' && (
            <div className="login-field">
              <input
                type="password"
                className="login-input"
                placeholder="Confirm Password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
                id="login-confirm-password"
              />
              <span className="login-field-icon">🔑</span>
            </div>
          )}

          <button
            type="submit"
            className="login-submit"
            disabled={loading}
            id="login-submit-btn"
          >
            {loading ? '⏳ Please wait...' : mode === 'login' ? '🚀 Sign In' : '✨ Create Account'}
          </button>
        </form>

        {/* Demo hint */}
        <div className="login-demo-hint">
          <p>
            <strong>Admin Login:</strong> username <strong>admin</strong> / password <strong>admin123</strong>
          </p>
        </div>

        <div className="login-footer">
          <p>Secure • Private • <span>ExpNic PRO</span></p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
