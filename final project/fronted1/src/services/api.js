const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";
const TOKEN_KEY = "expnic_token";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

async function request(path, options = {}) {
  const token = getToken();
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });

  if (response.status === 204) return null;
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401 && path !== "/api/auth/login") {
      localStorage.removeItem("expnic_token");
      localStorage.removeItem("expnic_current_user");
      window.location.reload();
    }
    throw new Error(data.message || data.detail || data.error || "Request failed");
  }
  return data;
}

export const api = {
  auth: {
    login: (username, password) => request("/api/auth/login", { method: "POST", body: JSON.stringify({ username, password }) }),
    signup: (username, password) => request("/api/auth/register", { method: "POST", body: JSON.stringify({ username, password }) }),
  },
  expenses: {
    list: () => request("/api/expenses"),
    create: (expense) => request("/api/expenses", { method: "POST", body: JSON.stringify(expense) }),
    update: (id, expense) => request(`/api/expenses/${id}`, { method: "PUT", body: JSON.stringify(expense) }),
    delete: (id) => request(`/api/expenses/${id}`, { method: "DELETE" }),
    clear: () => request("/api/expenses", { method: "DELETE" }),
  },
  income: {
    update: (monthlyIncome) => request("/api/income", { method: "PUT", body: JSON.stringify({ monthlyIncome }) }),
  },
  admin: {
    users: () => request("/api/admin/users"),
    userExpenses: (userId) => request(`/api/admin/users/${userId}/expenses`),
    deleteUser: (userId) => request(`/api/admin/users/${userId}`, { method: "DELETE" }),
    deleteUserExpense: (userId, expenseId) => request(`/api/admin/users/${userId}/expenses/${expenseId}`, { method: "DELETE" }),
  },
  logs: {
    list: () => request("/api/logs"),
  },
  search: (query, limit = 5) => request("/api/search", { method: "POST", body: JSON.stringify({ query, limit }) }),
};
