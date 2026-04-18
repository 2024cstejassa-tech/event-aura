const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

const db = new sqlite3.Database("event.db");

db.serialize(() => {

  db.run(`CREATE TABLE IF NOT EXISTS Users (
    user_id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE,
    password TEXT
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS Events (
    event_id INTEGER PRIMARY KEY AUTOINCREMENT,
    event_name TEXT,
    date TEXT,
    time TEXT,
    location TEXT,
    image TEXT
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS Registrations (
    reg_id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    event_id INTEGER,
    UNIQUE(user_id, event_id)
  )`);

  // Default events
  db.run(`INSERT OR IGNORE INTO Events VALUES
  (1,'Run Club','2026-04-29','6:30 AM','Mysuru','https://images.unsplash.com/photo-1558611848-73f7eb4001a1?w=800'),
  (2,'Music Night','2026-06-10','7:00 PM','Bangalore','https://images.unsplash.com/photo-1507874457470-272b3c8d8ee2?w=800'),
  (3,'Hackathon','2026-07-15','9:00 AM','Tech Park','https://images.unsplash.com/photo-1518770660439-4636190af475?w=800')
  `);
});

// LOGIN
app.post("/login", (req, res) => {
  const { username, password } = req.body;

  db.get(
    "SELECT * FROM Users WHERE username=? AND password=?",
    [username, password],
    (err, user) => {
      if (!user) return res.json({ success: false });
      res.json({ success: true });
    }
  );
});

// SIGNUP
app.post("/signup", (req, res) => {
  const { username, password } = req.body;

  db.run(
    "INSERT INTO Users (username, password) VALUES (?, ?)",
    [username, password],
    err => {
      if (err) return res.json({ success: false, msg: "User exists" });
      res.json({ success: true, msg: "Signup successful" });
    }
  );
});

// GET EVENTS
app.get("/events", (req, res) => {
  db.all("SELECT * FROM Events", [], (err, rows) => {
    res.json(rows);
  });
});

// ADD EVENT (🔥 FIXED)
app.post("/add-event", (req, res) => {
  const { name, date, time, location, image } = req.body;

  db.run(
    "INSERT INTO Events (event_name, date, time, location, image) VALUES (?, ?, ?, ?, ?)",
    [name, date, time, location, image],
    function(err) {
      if (err) {
        return res.send("Error adding event");
      }
      res.send("Event Added Successfully");
    }
  );
});

// REGISTER
app.post("/register", (req, res) => {
  const { username, event_id } = req.body;

  db.get("SELECT user_id FROM Users WHERE username=?", [username], (err, user) => {
    db.run(
      "INSERT INTO Registrations (user_id, event_id) VALUES (?, ?)",
      [user.user_id, event_id],
      err => {
        if (err) return res.send("Already Registered");
        res.send("Registered");
      }
    );
  });
});

// MY EVENTS
app.get("/my-events/:username", (req, res) => {
  db.all(`
    SELECT event_id FROM Registrations r
    JOIN Users u ON u.user_id = r.user_id
    WHERE u.username = ?
  `, [req.params.username], (err, rows) => {
    res.json(rows);
  });
});

app.listen(3000, () => console.log("🚀 Server running"));