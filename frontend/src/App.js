import React, { useState } from "react";
import Login from "./components/Login";
import Register from "./components/Register";
import Navbar from "./components/Navbar";
import Employees from "./components/Employees";
import Teams from "./components/Teams";
import Assign from "./components/Assign";
import "./App.css";

function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [screen, setScreen] = useState("login");

  const logout = () => {
    localStorage.removeItem("token");
    setToken(null);
    setScreen("login");
  };

  if (!token) {
    return (
      <div className="center-box">
        {screen === "login" ? (
          <Login
            onLogin={setToken}
            switchScreen={() => setScreen("register")}
          />
        ) : (
          <Register switchScreen={() => setScreen("login")} />
        )}
      </div>
    );
  }

  return (
    <>
      <Navbar switchScreen={setScreen} logout={logout} />
      {screen === "employees" && <Employees token={token} />}
      {screen === "teams" && <Teams token={token} />}
      {screen === "assign" && <Assign token={token} />}
    </>
  );
}

export default App;
