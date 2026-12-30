import { useState } from "react";
import { API_URL } from "./api";

export default function ExportButton({ onLogout }) {
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState("");

  const handleExport = async () => {
    setExporting(true);
    setError("");
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_URL}/students/export`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        const message = data.message || "Export failed";
        if (message === "Authentication required" || message === "Invalid or expired token") {
          onLogout();
        }
        throw new Error(message);
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "students.csv";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message);
    } finally {
      setExporting(false);
    }
  };

  return (
    <span className="export-wrap">
      <button className="btn btn-primary" onClick={handleExport} disabled={exporting}>
        {exporting ? "Exporting..." : "Export CSV"}
      </button>
      {error && <span className="error-message export-error">{error}</span>}
    </span>
  );
}