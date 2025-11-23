const express = require("express");
const cors = require("cors");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const sqlite3 = require("sqlite3").verbose();
const fs = require("fs");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

const JWT_SECRET = process.env.JWT_SECRET || "mysecretkey";

// SQLite Database
const db = new sqlite3.Database("./hrms.db");

// Initialize Tables
db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS organizations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL
    )`);

  db.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        org_id INTEGER,
        email TEXT UNIQUE,
        password TEXT,
        FOREIGN KEY(org_id) REFERENCES organizations(id)
    )`);

  db.run(`CREATE TABLE IF NOT EXISTS employees (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        org_id INTEGER,
        name TEXT,
        email TEXT,
        position TEXT,
        FOREIGN KEY(org_id) REFERENCES organizations(id)
    )`);

  db.run(`CREATE TABLE IF NOT EXISTS teams (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        org_id INTEGER,
        name TEXT,
        FOREIGN KEY(org_id) REFERENCES organizations(id)
    )`);

  db.run(`CREATE TABLE IF NOT EXISTS employee_teams (
        employee_id INTEGER,
        team_id INTEGER,
        FOREIGN KEY(employee_id) REFERENCES employees(id),
        FOREIGN KEY(team_id) REFERENCES teams(id)
    )`);

  db.run(`CREATE TABLE IF NOT EXISTS logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        org_id INTEGER,
        user_id INTEGER,
        action TEXT,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);
});

// Logging Helper
function addLog(orgId, userId, action) {
  const logLine = `[${new Date().toISOString()}] User '${userId}' - ${action}\n`;
  fs.appendFile("logs.txt", logLine, () => {});

  db.run(`INSERT INTO logs (org_id, user_id, action) VALUES (?,?,?)`, [
    orgId,
    userId,
    action,
  ]);
}

// Authentication Middleware
function authMiddleware(req, res, next) {
  const token = req.headers["authorization"];
  if (!token) return res.status(401).json({ error: "No token" });

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) return res.status(401).json({ error: "Invalid token" });
    req.user = decoded;
    next();
  });
}

// Register org + admin user
app.post("/auth/register", async (req, res) => {
  const { orgName, email, password } = req.body;
  const hashed = await bcrypt.hash(password, 10);

  db.run(
    `INSERT INTO organizations (name) VALUES (?)`,
    [orgName],
    function (err) {
      if (err) return res.status(400).json({ error: "Org creation failed" });
      let orgId = this.lastID;

      db.run(
        `INSERT INTO users (org_id, email, password) VALUES (?,?,?)`,
        [orgId, email, hashed],
        function (err) {
          if (err) return res.status(400).json({ error: "Email in use" });

          res.json({ message: "Registered successfully!" });
        }
      );
    }
  );
});

// Login user
app.post("/auth/login", (req, res) => {
  const { email, password } = req.body;

  db.get(`SELECT * FROM users WHERE email = ?`, [email], async (err, user) => {
    if (!user) return res.status(401).json({ error: "User not found" });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ error: "Wrong password" });

    const token = jwt.sign(
      { userId: user.id, orgId: user.org_id },
      JWT_SECRET,
      { expiresIn: "1d" }
    );

    addLog(user.org_id, user.id, "Logged in");
    res.json({ token });
  });
});

app.get("/employees", authMiddleware, (req, res) => {
  const { orgId } = req.user;
  db.all(`SELECT * FROM employees WHERE org_id=?`, [orgId], (err, rows) => {
    res.json(rows || []);
  });
});

app.post("/employees", authMiddleware, (req, res) => {
  const { orgId, userId } = req.user;
  const { name, email, position } = req.body;

  db.run(
    `INSERT INTO employees (org_id,name,email,position) VALUES (?,?,?,?)`,
    [orgId, name, email, position],
    function () {
      addLog(orgId, userId, `Employee created ID ${this.lastID}`);
      res.json({ id: this.lastID, name, email, position });
    }
  );
});

app.put("/employees/:id", authMiddleware, (req, res) => {
  const { orgId, userId } = req.user;
  const { name, email, position } = req.body;

  db.run(
    `UPDATE employees SET name=?, email=?, position=? WHERE id=? AND org_id=?`,
    [name, email, position, req.params.id, orgId],
    () => {
      addLog(orgId, userId, `Employee updated ${req.params.id}`);
      res.json({ message: "Updated" });
    }
  );
});

app.delete("/employees/:id", authMiddleware, (req, res) => {
  const { orgId, userId } = req.user;

  db.run(
    `DELETE FROM employees WHERE id=? AND org_id=?`,
    [req.params.id, orgId],
    () => {
      addLog(orgId, userId, `Employee deleted ${req.params.id}`);
      res.json({ message: "Deleted" });
    }
  );
});

app.get("/teams", authMiddleware, (req, res) => {
  const { orgId } = req.user;
  db.all(`SELECT * FROM teams WHERE org_id=?`, [orgId], (err, rows) => {
    res.json(rows || []);
  });
});

app.post("/teams", authMiddleware, (req, res) => {
  const { orgId, userId } = req.user;
  const { name } = req.body;

  db.run(
    `INSERT INTO teams (org_id,name) VALUES (?,?)`,
    [orgId, name],
    function () {
      addLog(orgId, userId, `Team created ID ${this.lastID}`);
      res.json({ id: this.lastID, name });
    }
  );
});

app.post("/assign", authMiddleware, (req, res) => {
  const { orgId, userId } = req.user;
  const { employeeId, teamId } = req.body;

  db.run(
    `INSERT INTO employee_teams (employee_id,team_id) VALUES (?,?)`,
    [employeeId, teamId],
    () => {
      addLog(orgId, userId, `Employee ${employeeId} added to Team ${teamId}`);
      res.json({ message: "Assigned" });
    }
  );
});

app.delete("/assign", authMiddleware, (req, res) => {
  const { orgId, userId } = req.user;
  const { employeeId, teamId } = req.body;

  db.run(
    `DELETE FROM employee_teams WHERE employee_id=? AND team_id=?`,
    [employeeId, teamId],
    () => {
      addLog(
        orgId,
        userId,
        `Employee ${employeeId} removed from Team ${teamId}`
      );
      res.json({ message: "Removed" });
    }
  );
});

const PORT = 4000;
app.listen(PORT, () =>
  console.log(`Backend running on http://localhost:${PORT}`)
);
