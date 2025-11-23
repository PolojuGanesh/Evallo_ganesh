import React, { useEffect, useState } from "react";
import "./index.css";
import { api } from "../../services/api";

export default function Assign({ token }) {
  const [employees, setEmployees] = useState([]);
  const [teams, setTeams] = useState([]);
  const [sel, setSel] = useState({ emp: "", team: "" });

  const load = async () => {
    setEmployees(await api.getEmployees(token));
    setTeams(await api.getTeams(token));
  };

  useEffect(() => {
    load();
  }, []);

  const assign = async () => {
    await api.assignTeam(token, {
      employeeId: sel.emp,
      teamId: sel.team,
    });
    alert("Assigned!");
  };

  return (
    <div className="page">
      <h2>Assign Employee</h2>

      <select onChange={(e) => setSel({ ...sel, emp: e.target.value })}>
        <option>Select Employee</option>
        {employees.map((e) => (
          <option key={e.id} value={e.id}>
            {e.name}
          </option>
        ))}
      </select>

      <select onChange={(e) => setSel({ ...sel, team: e.target.value })}>
        <option>Select Team</option>
        {teams.map((t) => (
          <option key={t.id} value={t.id}>
            {t.name}
          </option>
        ))}
      </select>

      <button onClick={assign}>Assign</button>
    </div>
  );
}
