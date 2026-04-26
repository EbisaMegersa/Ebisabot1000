import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { bot } from "./src/lib/bot.js";
import db from "./src/lib/db.js";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Telegram Bot integration
  if (process.env.TELEGRAM_BOT_TOKEN) {
    bot.start().catch(console.error);
    console.log("Telegram Bot started.");
  }

  // API Routes
  app.get("/api/user/:id", (req, res) => {
    const userId = req.params.id;
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json(user);
  });

  app.get("/api/history/:id", (req, res) => {
    const userId = req.params.id;
    const history = db.prepare('SELECT * FROM earnings_history WHERE user_id = ? ORDER BY created_at DESC LIMIT 20').all(userId);
    res.json(history);
  });

  app.post("/api/watch-ad", (req, res) => {
    const { userId } = req.body;
    const reward = 0.05; // $0.05 per ad

    try {
      const update = db.transaction(() => {
        db.prepare('UPDATE users SET balance = balance + ?, ads_watched = ads_watched + 1 WHERE id = ?').run(reward, userId);
        db.prepare('INSERT INTO earnings_history (user_id, amount, type) VALUES (?, ?, ?)').run(userId, reward, 'ad');
      });
      update();
      
      const user = db.prepare('SELECT balance, ads_watched FROM users WHERE id = ?').get(userId) as { balance: number, ads_watched: number };
      res.json({ success: true, balance: user.balance, ads_watched: user.ads_watched });
    } catch (e) {
      res.status(500).json({ error: "Failed to update balance" });
    }
  });

  app.post("/api/withdraw", (req, res) => {
    const { userId, amount, address } = req.body;
    const minWithdraw = 5.0;

    if (amount < minWithdraw) {
      return res.status(400).json({ error: `Minimum withdrawal is $${minWithdraw}` });
    }

    const user = db.prepare('SELECT balance FROM users WHERE id = ?').get(userId) as { balance: number };
    if (!user || user.balance < amount) {
      return res.status(400).json({ error: "Insufficient balance" });
    }

    try {
      const transaction = db.transaction(() => {
        db.prepare('UPDATE users SET balance = balance - ?, withdrawn = withdrawn + ? WHERE id = ?').run(amount, amount, userId);
        db.prepare('INSERT INTO withdrawals (user_id, amount, address) VALUES (?, ?, ?)').run(userId, amount, address);
      });
      transaction();
      res.json({ success: true });
    } catch (e) {
      res.status(500).json({ error: "Withdrawal failed" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
