import React, { useEffect, useState } from "react";
import "./index.css";
import { api } from "../../services/api";

export default function Teams({ token }) {
  const [teams, setTeams] = useState([]);
  const [name, setName] = useState("");

  const load = async () => {
    setTeams(await api.getTeams(token));
  };

  useEffect(() => {
    load();
  }, []);

  const submit = async () => {
    await api.addTeam(token, { name });
    setName("");
    load();
  };

  return (
    <div className="page">
      <h2>Teams</h2>
      <input
        placeholder="Team name"
        onChange={(e) => setName(e.target.value)}
      />
      <button onClick={submit}>Add</button>

      <ul>
        {teams.map((t) => (
          <li key={t.id}>{t.name}</li>
        ))}
      </ul>
    </div>
  );
}
