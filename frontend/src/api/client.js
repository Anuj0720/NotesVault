const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5001/api";

function getToken() {
  return localStorage.getItem("notevault_token");
}

async function request(path, { method = "GET", body, isFormData = false } = {}) {
  const headers = {};
  const token = getToken();

  if (token) headers["Authorization"] = `Bearer ${token}`;
  if (body && !isFormData) headers["Content-Type"] = "application/json";

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: isFormData ? body : body ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });

  // Notes viewed/downloaded as PDF blobs skip JSON parsing
  const contentType = res.headers.get("content-type") || "";
  const isJson = contentType.includes("application/json");
  const data = isJson ? await res.json() : await res.blob();

  if (!res.ok) {
    const message = isJson ? data?.message : "Request failed";
    throw new Error(message || `Request failed with status ${res.status}`);
  }

  return data;
}

export const api = {
  get: (path) => request(path),
  post: (path, body, opts = {}) => request(path, { method: "POST", body, ...opts }),
  put: (path, body) => request(path, { method: "PUT", body }),
  delete: (path) => request(path, { method: "DELETE" }),
  setToken: (token) => localStorage.setItem("notevault_token", token),
  clearToken: () => localStorage.removeItem("notevault_token"),
  getToken,
  BASE_URL,
};
