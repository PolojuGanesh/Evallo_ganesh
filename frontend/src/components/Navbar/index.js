import React from "react";
import "./index.css";

export default function Navbar({ switchScreen, logout }) {
  return (
    <nav>
      <button onClick={() => switchScreen("employees")}>Employees</button>
      <button onClick={() => switchScreen("teams")}>Teams</button>
      <button onClick={() => switchScreen("assign")}>Assign</button>
      <button className="logout" onClick={logout}>
        Logout
      </button>
    </nav>
  );
}
