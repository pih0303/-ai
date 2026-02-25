import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("church.db");

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS members (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    phone TEXT,
    email TEXT,
    address TEXT,
    registration_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    status TEXT DEFAULT 'active',
    notes TEXT
  );

  CREATE TABLE IF NOT EXISTS offerings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    member_id INTEGER,
    amount INTEGER NOT NULL,
    type TEXT NOT NULL, -- 십일조, 감사, 건축, 선교 등
    date DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (member_id) REFERENCES members(id)
  );

  CREATE TABLE IF NOT EXISTS prayer_requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    member_id INTEGER,
    content TEXT NOT NULL,
    date DATETIME DEFAULT CURRENT_TIMESTAMP,
    is_answered INTEGER DEFAULT 0,
    FOREIGN KEY (member_id) REFERENCES members(id)
  );
`);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/members", (req, res) => {
    const members = db.prepare("SELECT * FROM members ORDER BY registration_date DESC").all();
    res.json(members);
  });

  app.post("/api/members", (req, res) => {
    const { name, phone, email, address, notes } = req.body;
    const info = db.prepare(
      "INSERT INTO members (name, phone, email, address, notes) VALUES (?, ?, ?, ?, ?)"
    ).run(name, phone, email, address, notes);
    
    const newMember = db.prepare("SELECT * FROM members WHERE id = ?").get(info.lastInsertRowid);
    res.json(newMember);
  });

  app.get("/api/offerings", (req, res) => {
    const offerings = db.prepare(`
      SELECT o.*, m.name as member_name 
      FROM offerings o 
      LEFT JOIN members m ON o.member_id = m.id 
      ORDER BY date DESC
    `).all();
    res.json(offerings);
  });

  app.post("/api/offerings", (req, res) => {
    const { member_id, amount, type } = req.body;
    const info = db.prepare(
      "INSERT INTO offerings (member_id, amount, type) VALUES (?, ?, ?)"
    ).run(member_id, amount, type);
    res.json({ id: info.lastInsertRowid });
  });

  app.get("/api/prayers", (req, res) => {
    const prayers = db.prepare(`
      SELECT p.*, m.name as member_name 
      FROM prayer_requests p 
      LEFT JOIN members m ON p.member_id = m.id 
      ORDER BY date DESC
    `).all();
    res.json(prayers);
  });

  app.post("/api/prayers", (req, res) => {
    const { member_id, content } = req.body;
    const info = db.prepare(
      "INSERT INTO prayer_requests (member_id, content) VALUES (?, ?)"
    ).run(member_id, content);
    res.json({ id: info.lastInsertRowid });
  });

  app.get("/api/stats", (req, res) => {
    const memberCount = db.prepare("SELECT COUNT(*) as count FROM members").get().count;
    const totalOffering = db.prepare("SELECT SUM(amount) as total FROM offerings").get().total || 0;
    const recentMembers = db.prepare("SELECT * FROM members ORDER BY registration_date DESC LIMIT 5").all();
    
    res.json({
      memberCount,
      totalOffering,
      recentMembers
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
