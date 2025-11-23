import React, { useState } from "react";
import "./index.css";
import { api } from "../../services/api";

export default function Register({ switchScreen }) {
  const [orgName, setOrg] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const submit = async () => {
    await api.register({ orgName, email, password });
    alert("Registered! Now login");
    switchScreen();
  };

  return (
    <div className="box">
      <h2>Register</h2>
      <input
        placeholder="Organisation Name"
        onChange={(e) => setOrg(e.target.value)}
      />
      <input placeholder="Email" onChange={(e) => setEmail(e.target.value)} />
      <input
        type="password"
        placeholder="Password"
        onChange={(e) => setPassword(e.target.value)}
      />
      <button onClick={submit}>Register</button>

      <p onClick={switchScreen} className="link">
        Back to Login
      </p>
    </div>
  );
}
