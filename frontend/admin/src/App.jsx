import { useState, useEffect } from "react";
import axios from "axios";
import {
  Flag,
  LogOut,
  Plus,
  Settings2,
  Trash2,
  UserPlus,
  LogIn,
} from "lucide-react";
import "./index.css";

const API_URL = "http://localhost:5000/api";

function App() {
  const [token, setToken] = useState(
    localStorage.getItem("admin_token") || null,
  );
  const [view, setView] = useState("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [organizationId, setOrganizationId] = useState("");
  const [error, setError] = useState("");
  const [organizations, setOrganizations] = useState([]);
  const [flags, setFlags] = useState([]);
  const [newFlagKey, setNewFlagKey] = useState("");

  const fetchOrganizations = async () => {
    try {
      const res = await axios.get(`${API_URL}/organizations`);
      setOrganizations(res.data);
      if (res.data.length > 0) {
        setOrganizationId(res.data[0]._id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchFlags = async () => {
    try {
      const res = await axios.get(`${API_URL}/flags`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setFlags(res.data);
    } catch (err) {
      if (err.response?.status === 401) handleLogout();
    }
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    setError("");
    try {
      if (view === "signup") {
        await axios.post(`${API_URL}/auth/admin/signup`, {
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
        if (res.data.role !== "ORG_ADMIN") {
          setError("Unauthorized role");
          return;
        }
        localStorage.setItem("admin_token", res.data.token);
        setToken(res.data.token);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Authentication error");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("admin_token");
    setToken(null);
    setFlags([]);
  };

  const handleCreateFlag = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await axios.post(
        `${API_URL}/flags`,
        { key: newFlagKey, enabled: false },
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      setNewFlagKey("");
      fetchFlags();
    } catch (err) {
      setError(err.response?.data?.message || "Error creating flag");
    }
  };

  const toggleFlag = async (id, currentStatus) => {
    try {
      await axios.put(
        `${API_URL}/flags/${id}`,
        { enabled: !currentStatus },
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      fetchFlags();
    } catch (err) {
      console.error(err);
    }
  };

  const deleteFlag = async (id) => {
    try {
      await axios.delete(`${API_URL}/flags/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchFlags();
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (!token && view === "signup") {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      fetchOrganizations();
    }
  }, [token, view]);

  useEffect(() => {
    if (token) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      fetchFlags();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  if (!token) {
    return (
      <div className="app-container" style={{ maxWidth: "400px" }}>
        <div className="login-container">
          <div className="glass-card">
            <div style={{ textAlign: "center", marginBottom: "2rem" }}>
              <Settings2 size={48} color="#a855f7" />
              <h2 className="header-text" style={{ marginTop: "1rem" }}>
                Organization Admin
              </h2>
            </div>
            {error && (
              <div
                className={`error-message ${error.includes("successful") ? "success-msg" : ""}`}
              >
                {error}
              </div>
            )}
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
                style={{ width: "100%", marginBottom: "1rem" }}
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
                    style={{ color: "#a855f7", cursor: "pointer" }}
                    onClick={() => setView("signup")}
                  >
                    Sign up
                  </span>
                </>
              ) : (
                <>
                  Already have an account?{" "}
                  <span
                    style={{ color: "#a855f7", cursor: "pointer" }}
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
          <Settings2 /> Feature Flags Dashboard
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

      <div className="glass-card" style={{ marginBottom: "2rem" }}>
        <h3>Create Feature Flag</h3>
        {error && <div className="error-message">{error}</div>}
        <form
          onSubmit={handleCreateFlag}
          style={{ display: "flex", gap: "1rem", alignItems: "flex-end" }}
        >
          <div className="input-group" style={{ flex: 1, margin: 0 }}>
            <label>Flag Key (e.g., new_ui_dashboard)</label>
            <input
              type="text"
              className="input-field"
              value={newFlagKey}
              onChange={(e) => setNewFlagKey(e.target.value)}
              placeholder="feature_key_name"
              required
            />
          </div>
          <button type="submit" className="btn">
            <Plus size={18} /> Create
          </button>
        </form>
      </div>

      <div className="glass-card">
        <h3>Feature Flags ({flags.length})</h3>
        {flags.length === 0 ? (
          <p style={{ color: "#cbd5e1" }}>No feature flags created yet.</p>
        ) : (
          <ul className="org-list">
            {flags.map((flag) => (
              <li
                key={flag._id}
                className="org-item"
                style={{
                  borderLeft: `4px solid ${flag.enabled ? "#22c55e" : "#ef4444"}`,
                }}
              >
                <span
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.75rem",
                    fontWeight: 500,
                    fontFamily: "monospace",
                  }}
                >
                  <Flag
                    size={20}
                    color={flag.enabled ? "#22c55e" : "#ef4444"}
                  />
                  {flag.key}
                </span>
                <div
                  style={{ display: "flex", gap: "1rem", alignItems: "center" }}
                >
                  <span
                    style={{
                      padding: "0.25rem 0.5rem",
                      borderRadius: "4px",
                      fontSize: "0.8rem",
                      background: flag.enabled
                        ? "rgba(34, 197, 94, 0.2)"
                        : "rgba(239, 68, 68, 0.2)",
                      color: flag.enabled ? "#4ade80" : "#f87171",
                    }}
                  >
                    {flag.enabled ? "ENABLED" : "DISABLED"}
                  </span>
                  <button
                    onClick={() => toggleFlag(flag._id, flag.enabled)}
                    style={{
                      background: "transparent",
                      border: "1px solid #cbd5e1",
                      color: "#cbd5e1",
                      padding: "0.5rem 1rem",
                      borderRadius: "4px",
                      cursor: "pointer",
                    }}
                  >
                    Toggle
                  </button>
                  <button
                    onClick={() => deleteFlag(flag._id)}
                    style={{
                      background: "transparent",
                      border: "none",
                      color: "#ef4444",
                      cursor: "pointer",
                      padding: "0.5rem",
                    }}
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default App;
