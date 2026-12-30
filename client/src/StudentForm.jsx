import { useState } from "react";
import { request } from "./api";

export default function StudentForm({ student, onSaved, onCancel, onLogout }) {
  const [values, setValues] = useState({
    student_code: student?.student_code ?? "",
    name: student?.name ?? "",
    email: student?.email ?? "",
    phone: student?.phone ?? "",
    course: student?.course ?? "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setValues({ ...values, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    const body = {
      ...values,
      phone: values.phone === "" ? null : values.phone,
      course: values.course === "" ? null : values.course,
    };
    try {
      await request(student ? `/students/${student.id}` : "/students", {
        method: student ? "PUT" : "POST",
        body: JSON.stringify(body),
      });
      onSaved();
    } catch (err) {
      setError(err.message);
      if (
        err.message === "Authentication required" ||
        err.message === "Invalid or expired token"
      ) {
        onLogout();
      }
      setSaving(false);
    }
  };

  return (
    <form className="card form-card" onSubmit={handleSubmit}>
      <h2>{student ? "Edit student" : "Add student"}</h2>
      <label className="form-label">
        <span>Student code</span>
        <input name="student_code" value={values.student_code} onChange={handleChange} />
      </label>
      <label className="form-label">
        <span>Name</span>
        <input name="name" value={values.name} onChange={handleChange} />
      </label>
      <label className="form-label">
        <span>Email</span>
        <input name="email" value={values.email} onChange={handleChange} />
      </label>
      <label className="form-label">
        <span>Phone</span>
        <input name="phone" value={values.phone} onChange={handleChange} />
      </label>
      <label className="form-label">
        <span>Course</span>
        <input name="course" value={values.course} onChange={handleChange} />
      </label>
      {error && <p className="error-message">{error}</p>}
      <div className="form-actions">
        <button className="btn btn-primary" type="submit" disabled={saving}>
          Save
        </button>
        <button className="btn btn-secondary" type="button" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
