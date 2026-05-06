import { useState, useEffect } from "react";
import axios from "axios";
import {
  UserCircle,
  LogOut,
  CheckCircle,
  XCircle,
  Search,
  LogIn,
  UserPlus,
} from "lucide-react";
import "./index.css";

const API_URL = "http://localhost:5000/api";

function App() {
  const [token, setToken] = useState(
    localStorage.getItem("user_token") || null,
  );
  const [view, setView] = useState("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [organizationId, setOrganizationId] = useState("");
  const [error, setError] = useState("");
  const [organizations, setOrganizations] = useState([]);
  const [flagKey, setFlagKey] = useState("");
  const [flagResult, setFlagResult] = useState(null);

  const fetchOrganizations = async () => {
    try {
      const res = await axios.get(`${API_URL}/organizations`);
      setOrganizations(res.data);
      if (res.data.length > 0) setOrganizationId(res.data[0]._id);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    setError("");
    try {
      if (view === "signup") {
        await axios.post(`${API_URL}/auth/user/signup`, {
          username,
          password,
          organizationId,
        });
        setView("login");
        window.confirm("Signup successful! Please login.");
      } else {
        const res = await axios.post(`${API_URL}/auth/login`, {
          username,
          password,
        });
        if (res.data.role !== "END_USER") {
          setError("Unauthorized role");
          return;
        }
        localStorage.setItem("user_token", res.data.token);
        setToken(res.data.token);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Authentication error");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("user_token");
    setToken(null);
    setFlagResult(null);
    setFlagKey("");
  };

  const handleCheckFlag = async (e) => {
    e.preventDefault();
    setError("");
    setFlagResult(null);
    try {
      const res = await axios.get(`${API_URL}/flags/check/${flagKey}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setFlagResult(res.data);
    } catch (err) {
      if (err.response?.status === 401) handleLogout();
      else setError("Error checking feature flag");
    }
  };

  useEffect(() => {
    if (!token && view === "signup") {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      fetchOrganizations();
    }
  }, [token, view]);

  if (!token) {
    return (
      <div className="app-container">
        <div className="login-container">
          <div className="glass-card">
            <div style={{ textAlign: "center", marginBottom: "2rem" }}>
              <UserCircle size={48} color="#22c55e" />
              <h2
                className="header-text"
                style={{
                  marginTop: "1rem",
                }}
              >
                End User Portal
              </h2>
            </div>
            {error && <div className="error-message">{error}</div>}
            <form onSubmit={handleAuth}>
              <div className="input-group">
                <label>Username</label>
                <input
                  type="text"
                  className="input-field"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>
              <div className="input-group">
                <label>Password</label>
                <input
                  type="password"
                  className="input-field"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              {view === "signup" && (
                <div className="input-group">
                  <label>Organization</label>
                  <select
                    className="input-field"
                    value={organizationId}
                    onChange={(e) => setOrganizationId(e.target.value)}
                    required
                  >
                    {organizations.map((org) => (
                      <option key={org._id} value={org._id}>
                        {org.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <button
                type="submit"
                className="btn"
                style={{
                  width: "100%",
                  marginBottom: "1rem",
                  background: "linear-gradient(to right, #22c55e, #10b981)",
                }}
              >
                {view === "signup" ? (
                  <>
                    <UserPlus size={18} /> Sign Up
                  </>
                ) : (
                  <>
                    <LogIn size={18} /> Login
                  </>
                )}
              </button>
            </form>

            <div
              style={{
                textAlign: "center",
                fontSize: "0.9rem",
                color: "#cbd5e1",
              }}
            >
              {view === "login" ? (
                <>
                  Don't have an account?{" "}
                  <span
                    style={{ color: "#22c55e", cursor: "pointer" }}
                    onClick={() => setView("signup")}
                  >
                    Sign up
                  </span>
                </>
              ) : (
                <>
                  Already have an account?{" "}
                  <span
                    style={{ color: "#22c55e", cursor: "pointer" }}
                    onClick={() => setView("login")}
                  >
                    Login
                  </span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      <div className="nav-bar">
        <h2
          className="header-text"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
            margin: 0,
          }}
        >
          <UserCircle /> End User Dashboard
        </h2>
        <button
          className="btn"
          style={{
            background: "transparent",
            border: "1px solid #ef4444",
            color: "#ef4444",
          }}
          onClick={handleLogout}
        >
          <LogOut size={18} /> Logout
        </button>
      </div>

      <div className="glass-card">
        <h3 style={{ textAlign: "center", marginBottom: "2rem" }}>
          Check Feature Flag Status
        </h3>
        {error && <div className="error-message">{error}</div>}

        <form
          onSubmit={handleCheckFlag}
          style={{ display: "flex", flexDirection: "column", gap: "1rem" }}
        >
          <div className="input-group" style={{ margin: 0 }}>
            <label>Feature Key</label>
            <input
              type="text"
              className="input-field"
              value={flagKey}
              onChange={(e) => setFlagKey(e.target.value)}
              placeholder="e.g. new_ui_dashboard"
              required
              style={{ fontSize: "1.2rem", padding: "1rem" }}
            />
          </div>
          <button
            type="submit"
            className="btn"
            style={{
              width: "100%",
              padding: "1rem",
              fontSize: "1.1rem",
              background: "linear-gradient(to right, #22c55e, #10b981)",
            }}
          >
            <Search size={20} /> Check Feature
          </button>
        </form>

        {flagResult !== null && (
          <div
            style={{
              marginTop: "2rem",
              padding: "2rem",
              borderRadius: "12px",
              background: flagResult.enabled
                ? "rgba(34, 197, 94, 0.1)"
                : "rgba(239, 68, 68, 0.1)",
              border: `1px solid ${flagResult.enabled ? "rgba(34, 197, 94, 0.3)" : "rgba(239, 68, 68, 0.3)"}`,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "1rem",
            }}
          >
            {flagResult.enabled ? (
              <CheckCircle size={64} color="#4ade80" />
            ) : (
              <XCircle size={64} color="#f87171" />
            )}
            <h2
              style={{
                color: flagResult.enabled ? "#4ade80" : "#f87171",
                margin: 0,
              }}
            >
              Feature is {flagResult.enabled ? "ENABLED" : "DISABLED"}
            </h2>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
