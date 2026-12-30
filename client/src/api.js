export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export async function request(path, options = {}) {
  const token = localStorage.getItem("token");
  const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(`${API_URL}${path}`, { ...options, headers });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (Array.isArray(data.errors) && data.errors.length) {
      throw new Error(
        data.errors.map((e) => (typeof e === "string" ? e : e.msg || e.message || JSON.stringify(e))).join(", ")
      );
    }
    throw new Error(data.message || "Request failed");
  }
  return data;
}
