import { useState, useEffect } from "react";
import { request } from "./api";
import StudentForm from "./StudentForm";
import ExportButton from "./ExportButton";

export default function StudentList({ onLogout }) {
  const [students, setStudents] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });
  const [input, setInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        let path = `/students?page=${page}&limit=${limit}`;
        if (search) path = `/students?search=${encodeURIComponent(search)}&page=${page}&limit=${limit}`;
        const result = await request(path);
        if (!active) return;
        setStudents(result.data);
        setPagination(result.pagination);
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
  }, [search, page, limit, reloadKey]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    setSearch(input);
  };

  if (editing) {
    return (
      <StudentForm
        student={editing === "new" ? undefined : editing}
        onSaved={() => {
          setEditing(null);
          setReloadKey(reloadKey + 1);
        }}
        onCancel={() => setEditing(null)}
        onLogout={onLogout}
      />
    );
  }

  return (
    <div className="card content-card">
      <form className="search-form" onSubmit={handleSearch}>
        <input
          type="text"
          placeholder="Search students"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button className="btn btn-primary" type="submit">Search</button>
      </form>
      {loading && <p className="loading-text">Loading...</p>}
      {error && <p className="error-message">{error}</p>}
      <div className="table-actions">
        <button className="btn btn-primary" onClick={() => setEditing("new")}>Add student</button>
        <ExportButton onLogout={onLogout} />
      </div>
      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Code</th>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Course</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {students.map((s) => (
              <tr key={s.id}>
                <td>{s.student_code}</td>
                <td>{s.name}</td>
                <td>{s.email}</td>
                <td>{s.phone ?? "-"}</td>
                <td>{s.course ?? "-"}</td>
                <td>
                  <button className="btn btn-secondary btn-small" onClick={() => setEditing(s)}>Edit</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!loading && students.length === 0 && <p>No students found</p>}
      <div className="pagination">
        <button className="btn btn-secondary" onClick={() => setPage(page - 1)} disabled={pagination.page <= 1}>
          Previous
        </button>
        <span>Page {pagination.page} of {pagination.totalPages}</span>
        <button
          className="btn btn-secondary"
          onClick={() => setPage(page + 1)}
          disabled={pagination.page >= pagination.totalPages}
        >
          Next
        </button>
      </div>
    </div>
  );
}