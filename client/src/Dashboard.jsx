import { useState, useEffect } from "react";
import { request } from "./api";

export default function Dashboard({ onLogout, onBack }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const result = await request("/dashboard");
        if (active) setData(result);
      } catch (err) {
        if (!active) return;
        setError(err.message);
        if (
          err.message === "Authentication required" ||
          err.message === "Invalid or expired token"
        ) {
          onLogout();
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const cards = data
    ? [
        ["Total students", data.totalStudents],
        ["Added in last 7 days", data.addedLast7Days],
        ["Missing phone", data.missingPhone],
      ]
    : [];

  return (
    <div className="card dashboard-card">
      <button className="btn btn-secondary" onClick={onBack}>Back to students</button>
      {loading && <p className="loading-text">Loading...</p>}
      {error && <p className="error-message">{error}</p>}
      {data && (
        <div>
          <div className="summary-grid">
            {cards.map(([label, value]) => (
              <div className="summary-card" key={label}>
                <div className="summary-label">{label}</div>
                <strong className="summary-value">{value}</strong>
              </div>
            ))}
          </div>
          {data.studentsPerCourse.length === 0 ? (
            <p>No course data</p>
          ) : (
            <div className="table-wrap dashboard-table">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Course</th>
                    <th>Count</th>
                  </tr>
                </thead>
                <tbody>
                  {data.studentsPerCourse.map((c, i) => (
                    <tr key={i}>
                      <td>{c.course ?? "-"}</td>
                      <td>{c.count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
