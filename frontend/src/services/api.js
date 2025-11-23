const API_URL = "http://localhost:4000";

export const api = {
  register: (data) =>
    fetch(`${API_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then((res) => res.json()),

  login: (data) =>
    fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then((res) => res.json()),

  getEmployees: (token) =>
    fetch(`${API_URL}/employees`, {
      headers: { Authorization: token },
    }).then((res) => res.json()),

  addEmployee: (token, data) =>
    fetch(`${API_URL}/employees`, {
      method: "POST",
      headers: { Authorization: token, "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then((res) => res.json()),

  getTeams: (token) =>
    fetch(`${API_URL}/teams`, {
      headers: { Authorization: token },
    }).then((res) => res.json()),

  addTeam: (token, data) =>
    fetch(`${API_URL}/teams`, {
      method: "POST",
      headers: { Authorization: token, "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then((res) => res.json()),

  assignTeam: (token, data) =>
    fetch(`${API_URL}/assign`, {
      method: "POST",
      headers: { Authorization: token, "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then((res) => res.json()),
};
