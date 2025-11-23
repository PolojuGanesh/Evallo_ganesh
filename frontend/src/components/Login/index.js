import React, { useState } from "react";
import "./index.css";
import { api } from "../../services/api";

export default function Login({ onLogin, switchScreen }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const submit = async () => {
    const res = await api.login({ email, password });
    if (res.token) {
      localStorage.setItem("token", res.token);
      onLogin(res.token);
    } else alert("Login failed");
  };

  return (
    <div className="box">
      <h2>Login</h2>
      <input placeholder="Email" onChange={(e) => setEmail(e.target.value)} />
      <input
        type="password"
        placeholder="Password"
        onChange={(e) => setPassword(e.target.value)}
      />
      <button onClick={submit}>Login</button>
      <p onClick={switchScreen} className="link">
        Create account
      </p>
    </div>
  );
}
