import { useState } from "react";
import Login from "./Login";
import StudentList from "./StudentList";
import Dashboard from "./Dashboard";
import Home from "./Home";

export default function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [user, setUser] = useState(JSON.parse(localStorage.getItem("user") || "null"));

  const [view, setView] = useState("students");
  const [started, setStarted] = useState(false);

  const handleLogin = (u) => {
    setUser(u);
    setToken(localStorage.getItem("token"));
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken(null);
    setUser(null);
    setView("students");
    setStarted(false);
  };

  if (!token) {
    if (!started) return <Home onStart={() => setStarted(true)} />;
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-inner">
          <div className="app-name">Student Management</div>
          <div className="user-info">
            <span>Welcome, {user?.username}</span>
            <span>Role: {user?.role}</span>
          </div>
        </div>
      </header>
      <main className="main-content">
        <div className="app-actions">
          <button className="btn btn-secondary" onClick={handleLogout}>Logout</button>
          <button className="btn btn-primary" onClick={() => setView("dashboard")}>
            Dashboard
          </button>
        </div>
        {view === "dashboard" ? (
          <Dashboard onLogout={handleLogout} onBack={() => setView("students")} />
        ) : (
          <StudentList onLogout={handleLogout} />
        )}
      </main>
    </div>
  );
}
