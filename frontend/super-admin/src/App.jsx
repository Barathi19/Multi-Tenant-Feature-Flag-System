import { useState, useEffect } from "react";
import axios from "axios";
import { Building2, LogOut, Plus, ShieldCheck } from "lucide-react";
import "./index.css";
import { useCallback } from "react";

const API_URL = "http://localhost:5000/api";

function App() {
  const [token, setToken] = useState(
    localStorage.getItem("super_admin_token") || null,
  );
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [organizations, setOrganizations] = useState([]);
  const [newOrgName, setNewOrgName] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`${API_URL}/auth/super-admin/login`, {
        username,
        password,
      });
      const { token } = res.data;
      localStorage.setItem("super_admin_token", token);
      setToken(token);
      setError("");
    } catch (err) {
      console.error(err, "ERROR");
      setError("Invalid credentials");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("super_admin_token");
    setToken(null);
    setOrganizations([]);
  };

  const fetchOrganizations = useCallback(async () => {
    try {
      const res = await axios.get(`${API_URL}/organizations`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setOrganizations(res.data);
    } catch (err) {
      if (err.response?.status === 401) handleLogout();
    }
  }, [token]);

  const handleCreateOrg = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await axios.post(
        `${API_URL}/organizations`,
        { name: newOrgName },
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      setNewOrgName("");
      fetchOrganizations();
    } catch (err) {
      setError(err.response?.data?.message || "Error creating organization");
    }
  };

  useEffect(() => {
    if (token) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      fetchOrganizations();
    }
  }, [fetchOrganizations, token]);

  if (!token) {
    return (
      <div className="app-container" style={{ maxWidth: "400px" }}>
        <div className="login-container">
          <div className="glass-card">
            <div style={{ textAlign: "center", marginBottom: "2rem" }}>
              <ShieldCheck size={48} color="#6366f1" />
              <h2 className="header-text" style={{ marginTop: "1rem" }}>
                Super Admin Portal
              </h2>
            </div>
            {error && <div className="error-message">{error}</div>}
            <form onSubmit={handleLogin}>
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
              <button type="submit" className="btn" style={{ width: "100%" }}>
                Login
              </button>
            </form>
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
          <ShieldCheck /> Super Admin Dashboard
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
        <h3>Create Organization</h3>
        {error && <div className="error-message">{error}</div>}
        <form
          onSubmit={handleCreateOrg}
          style={{ display: "flex", gap: "1rem", alignItems: "flex-end" }}
        >
          <div className="input-group" style={{ flex: 1, margin: 0 }}>
            <label>Organization Name</label>
            <input
              type="text"
              className="input-field"
              value={newOrgName}
              onChange={(e) => setNewOrgName(e.target.value)}
              placeholder="e.g. Acme Corp"
              required
            />
          </div>
          <button type="submit" className="btn">
            <Plus size={18} /> Create
          </button>
        </form>
      </div>

      <div className="glass-card">
        <h3>Organizations ({organizations.length})</h3>
        {organizations.length === 0 ? (
          <p style={{ color: "#cbd5e1" }}>No organizations created yet.</p>
        ) : (
          <ul className="org-list">
            {organizations.map((org) => (
              <li key={org._id} className="org-item">
                <span
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.75rem",
                    fontWeight: 500,
                  }}
                >
                  <Building2 size={20} color="#60a5fa" />
                  {org.name}
                </span>
                <span style={{ color: "#94a3b8", fontSize: "0.85rem" }}>
                  ID: {org._id}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default App;
