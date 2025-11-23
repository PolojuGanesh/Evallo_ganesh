import React, { useEffect, useState } from "react";
import "./index.css";
import { api } from "../../services/api";

export default function Employees({ token }) {
  const [employees, setEmployees] = useState([]);
  const [form, setForm] = useState({ name: "", email: "", position: "" });

  const load = async () => {
    const data = await api.getEmployees(token);
    setEmployees(data);
  };

  useEffect(() => {
    load();
  }, []);

  const submit = async () => {
    await api.addEmployee(token, form);
    setForm({ name: "", email: "", position: "" });
    load();
  };

  return (
    <div className="page">
      <h2>Employees</h2>

      <input
        placeholder="Name"
        onChange={(e) => setForm({ ...form, name: e.target.value })}
      />
      <input
        placeholder="Email"
        onChange={(e) => setForm({ ...form, email: e.target.value })}
      />
      <input
        placeholder="Position"
        onChange={(e) => setForm({ ...form, position: e.target.value })}
      />
      <button onClick={submit}>Add</button>

      <ul>
        {employees.map((e) => (
          <li key={e.id}>
            {e.name} — {e.position}
          </li>
        ))}
      </ul>
    </div>
  );
}
