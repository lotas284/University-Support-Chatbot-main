import { useState } from "react";
import { useAuth } from "../AuthContext";

const LOGO_ICON = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ width: 32, height: 32 }}>
    <rect x="4" y="5" width="16" height="13" rx="3" />
    <circle cx="9" cy="11" r="2.5" fill="currentColor" stroke="none" />
    <circle cx="15" cy="11" r="2.5" fill="currentColor" stroke="none" />
    <rect x="7" y="14.5" width="10" height="2" rx="1" fill="currentColor" stroke="none" />
    <path d="M12 5V1" />
    <circle cx="12" cy="1" r="1.5" fill="currentColor" stroke="none" />
  </svg>
);

export default function LoginPage({ onNavigateRegister }) {
  const { login } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setError("Please fill in all fields");
      return;
    }
    setError("");
    setLoading(true);
    try {
      await login(username.trim(), password);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">{LOGO_ICON}</div>
        <h1 className="auth-title">Welcome Back</h1>
        <p className="auth-subtitle">Sign in to Student Support Assistant</p>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="auth-field">
            <label htmlFor="username">Username</label>
            <input
              id="username"
              type="text"
              placeholder="Enter your username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoFocus
            />
          </div>

          <div className="auth-field">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error && <div className="auth-error">{error}</div>}

          <button type="submit" className="auth-btn" disabled={loading}>
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <p className="auth-footer">
          Don't have an account?{" "}
          <button className="auth-link" onClick={onNavigateRegister}>
            Register
          </button>
        </p>
      </div>
    </div>
  );
}
