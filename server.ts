import express from "express";
import { createServer as createViteServer } from "vite";
import TelegramBot from "node-telegram-bot-api";
import Database from "better-sqlite3";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

// Database Setup
const db = new Database("database.db");
db.pragma('foreign_keys = ON');
db.exec(`
  CREATE TABLE IF NOT EXISTS promocodes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT UNIQUE NOT NULL,
    reward_name TEXT NOT NULL,
    reward_type TEXT NOT NULL,
    points INTEGER DEFAULT 0,
    gift_image TEXT,
    max_uses INTEGER DEFAULT 0,
    max_uses_per_user INTEGER DEFAULT 0,
    is_active INTEGER DEFAULT 1,
    source_site TEXT DEFAULT 'Official'
  );

  CREATE TABLE IF NOT EXISTS redemptions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    uid TEXT NOT NULL,
    promocode_id INTEGER NOT NULL,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (promocode_id) REFERENCES promocodes(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS news (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    excerpt TEXT NOT NULL,
    date TEXT NOT NULL,
    image TEXT NOT NULL,
    category TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS channels (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    url TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT
  );

  CREATE TABLE IF NOT EXISTS users (
    chat_id INTEGER PRIMARY KEY,
    uid TEXT
  );
`);

// Migration: Add columns to promocodes if they don't exist
try {
  db.prepare("ALTER TABLE promocodes ADD COLUMN source_site TEXT DEFAULT 'Official'").run();
} catch (e) {}
try {
  db.prepare("ALTER TABLE promocodes ADD COLUMN max_uses INTEGER DEFAULT 0").run();
} catch (e) {}
try {
  db.prepare("ALTER TABLE promocodes ADD COLUMN max_uses_per_user INTEGER DEFAULT 0").run();
} catch (e) {}

// Seed initial data if empty
const promoCount = db.prepare("SELECT COUNT(*) as count FROM promocodes").get() as { count: number };
if (promoCount.count === 0) {
  const insert = db.prepare("INSERT INTO promocodes (code, reward_name, reward_type, points, source_site) VALUES (?, ?, ?, ?, ?)");
  insert.run("FC25WELCOME", "Welcome Pack (85+ Player)", "Player Pack", 0, "Official");
  insert.run("FCMOBILE2024", "1,000 FC Points", "FC Points", 1000, "Partner");
  insert.run("LEGENDARYKIT", "Limited Edition Kit", "Kit", 0, "Website");
  insert.run("GIFT777", "777,000 Coins", "Coins", 0, "Telegram");
  insert.run("EASPORTSFC", "Premium Gold Pack", "Pack", 0, "Official");
  insert.run("FCM25LAUNCH", "Launch Celebration Pack", "Pack", 0, "Official");
  insert.run("TOTY2024", "TOTY Nominee Player", "Player", 0, "Official");
  insert.run("WINTERWILDCARD", "Winter Wildcard Token", "Token", 0, "Website");
  insert.run("CHAMPIONSLEAGUE", "UCL Live Player", "Player", 0, "Partner");
}

const newsCount = db.prepare("SELECT COUNT(*) as count FROM news").get() as { count: number };
if (newsCount.count === 0) {
  const insert = db.prepare("INSERT INTO news (title, excerpt, date, image, category) VALUES (?, ?, ?, ?, ?)");
  insert.run("New Season Kickoff", "Get ready for the most exciting season yet with new players and rewards.", "2024-03-01", "https://picsum.photos/seed/fc1/800/400", "UPDATE");
  insert.run("TOTY Nominees Revealed", "Check out the full list of Team of the Year nominees and vote for your favorites.", "2024-03-02", "https://picsum.photos/seed/fc2/800/400", "PROMO");
  insert.run("Weekend Challenge", "Complete the weekend challenge to earn exclusive kits and player packs.", "2024-03-03", "https://picsum.photos/seed/fc3/800/400", "EVENT");
  insert.run("Server Maintenance", "Servers will be down for maintenance on Wednesday from 02:00 to 04:00 UTC.", "2024-03-04", "https://picsum.photos/seed/fc4/800/400", "UPDATE");
}

const channelCount = db.prepare("SELECT COUNT(*) as count FROM channels").get() as { count: number };
if (channelCount.count === 0) {
  const insert = db.prepare("INSERT INTO channels (name, url) VALUES (?, ?)");
  insert.run("Official FC Rewards", "https://t.me/fcreedem");
}

const settingsCount = db.prepare("SELECT COUNT(*) as count FROM settings").get() as { count: number };
if (settingsCount.count === 0) {
  db.prepare("INSERT INTO settings (key, value) VALUES (?, ?)").run("support_text", "Contact our official Telegram support for any issues regarding your rewards.");
}

// Telegram Bot Setup
const token = process.env.TELEGRAM_BOT_TOKEN || "8165373284:AAE4KaUxX_dE744-l-rqgcf-wHuO41odHdQ";
const bot = new TelegramBot(token, { polling: true });

// Handle polling errors gracefully
bot.on('polling_error', (error: any) => {
  if (error.code === 'ETELEGRAM' && error.message.includes('409 Conflict')) {
    console.log('Telegram polling conflict detected. This is usually due to server restart. The bot will automatically retry.');
  } else {
    console.error('Telegram Polling Error:', error.code, error.message);
  }
});

// Graceful shutdown
const shutdown = async () => {
  console.log('Shutting down bot polling...');
  try {
    await bot.stopPolling();
    console.log('Bot polling stopped.');
  } catch (e) {
    console.error('Error stopping bot polling:', e);
  }
  process.exit(0);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

bot.onText(/\/start/, (msg) => {
  const chatId = msg.chat.id;
  const user = db.prepare("SELECT uid FROM users WHERE chat_id = ?").get(chatId) as { uid: string } | undefined;

  const keyboard = [
    [{ text: "🎁 Active Promos" }, { text: "🚀 How to Redeem" }],
    [{ text: "📢 Official Channel" }, { text: "🛠 Support" }]
  ];

  if (user?.uid) {
    keyboard.unshift([{ text: "⚡️ Quick Redeem" }, { text: "👤 My UID: " + user.uid }]);
  } else {
    keyboard.unshift([{ text: "🆔 Set My UID" }]);
  }

  const opts = {
    reply_markup: {
      keyboard: keyboard,
      resize_keyboard: true,
      one_time_keyboard: false
    }
  };
  const appUrl = process.env.APP_URL || "https://ais-dev-lptbqap7vwb5x5nija5w5g-72904424507.asia-southeast1.run.app";
  bot.sendMessage(chatId, `Welcome to FC Mobile Rewards Bot! ⚽️\n\n${user?.uid ? `Your UID is saved: *${user.uid}*` : "Please set your UID to enable one-click redemptions."}\n\n🔗 *Get Promocodes here:* [${appUrl}](${appUrl})`, { ...opts, parse_mode: "Markdown", disable_web_page_preview: true });
});

// Handle button clicks
bot.on('message', (msg) => {
  const chatId = msg.chat.id;
  const text = msg.text;
  if (!text || text.startsWith('/')) return;

  if (text === "🎁 Active Promos") {
    const appUrl = process.env.APP_URL || "https://ais-dev-lptbqap7vwb5x5nija5w5g-72904424507.asia-southeast1.run.app";
    bot.sendMessage(chatId, `🔥 *Active Promocodes:*\n\nPromokodlarni ko'rish va nusxalash uchun rasmiy saytimizga kiring:\n\n🔗 [${appUrl}](${appUrl})`, { parse_mode: "Markdown", disable_web_page_preview: true });
  } else if (text === "🚀 How to Redeem") {
    const appUrl = process.env.APP_URL || "https://ais-dev-lptbqap7vwb5x5nija5w5g-72904424507.asia-southeast1.run.app";
    bot.sendMessage(chatId, `🚀 *Qanday qilib promokoddan foydalanish mumkin?*\n\n1. Rasmiy saytimizga kiring: [${appUrl}](${appUrl})\n2. Kerakli promokodni nusxalang.\n3. Botga qaytib \`/redeem <UID> <PROMOCODE>\` formatida yuboring.\n\nYoki UID raqamingizni saqlab, saytning o'zida bir zumda faollashtiring!`, { parse_mode: "Markdown", disable_web_page_preview: true });
  } else if (text === "📢 Official Channel") {
    const channels = db.prepare("SELECT * FROM channels").all() as any[];
    if (channels.length > 0) {
      const list = channels.map(c => `• [${c.name}](${c.url})`).join("\n");
      bot.sendMessage(chatId, `📢 *Our Official Channels:*\n\n${list}`, { parse_mode: "Markdown", disable_web_page_preview: true });
    } else {
      bot.sendMessage(chatId, "No official channels listed yet.");
    }
  } else if (text === "🛠 Support") {
    const support = db.prepare("SELECT value FROM settings WHERE key = 'support_text'").get() as { value: string };
    bot.sendMessage(chatId, support?.value || "Contact support for assistance.");
  } else if (text === "🆔 Set My UID" || text.startsWith("👤 My UID:")) {
    bot.sendMessage(chatId, "Please send your FC Mobile UID (8-12 digits).\nExample: `123456789`", { parse_mode: "Markdown" });
  } else if (text === "⚡️ Quick Redeem") {
    const user = db.prepare("SELECT uid FROM users WHERE chat_id = ?").get(chatId) as { uid: string } | undefined;
    if (!user?.uid) {
      bot.sendMessage(chatId, "Please set your UID first!");
      return;
    }
    const appUrl = process.env.APP_URL || "https://ais-dev-lptbqap7vwb5x5nija5w5g-72904424507.asia-southeast1.run.app";
    bot.sendMessage(chatId, `⚡️ *Quick Redeem:*\n\nBarcha faol promokodlarni saytimiz orqali bir zumda faollashtirishingiz mumkin:\n\n🔗 [${appUrl}](${appUrl})`, { parse_mode: "Markdown", disable_web_page_preview: true });
  } else if (/^\d{8,12}$/.test(text)) {
    // Save UID
    db.prepare("INSERT OR REPLACE INTO users (chat_id, uid) VALUES (?, ?)").run(chatId, text);
    bot.sendMessage(chatId, `✅ UID saved successfully: *${text}*\n\nYou can now use ⚡️ *Quick Redeem*!`, { parse_mode: "Markdown" });
  }
});

// Handle inline button clicks
bot.on('callback_query', (query) => {
  const chatId = query.message?.chat.id;
  if (!chatId || !query.data) return;

  if (query.data.startsWith('redeem_')) {
    const code = query.data.replace('redeem_', '');
    const user = db.prepare("SELECT uid FROM users WHERE chat_id = ?").get(chatId) as { uid: string } | undefined;
    
    if (!user?.uid) {
      bot.answerCallbackQuery(query.id, { text: "UID not found. Please set it first.", show_alert: true });
      return;
    }

    const result = redeemPromocode(user.uid, code);
    if (result.success) {
      bot.sendMessage(chatId, `✅ *Success!* \n\n*Reward:* ${result.reward}\n*UID:* ${user.uid}\n\nYour reward will be sent to your in-game mailbox.`, { parse_mode: "Markdown" });
      bot.answerCallbackQuery(query.id, { text: "Redemption successful!" });
    } else {
      bot.sendMessage(chatId, `❌ *Error:* ${result.message}`);
      bot.answerCallbackQuery(query.id, { text: "Redemption failed." });
    }
  }
});

bot.onText(/\/promos/, (msg) => {
  const chatId = msg.chat.id;
  const appUrl = process.env.APP_URL || "https://ais-dev-lptbqap7vwb5x5nija5w5g-72904424507.asia-southeast1.run.app";
  bot.sendMessage(chatId, `🔥 *Active Promocodes:*\n\nPromokodlarni ko'rish va nusxalash uchun rasmiy saytimizga kiring:\n\n🔗 [${appUrl}](${appUrl})`, { parse_mode: "Markdown", disable_web_page_preview: true });
});

bot.onText(/\/redeem (.+) (.+)/, (msg, match) => {
  const chatId = msg.chat.id;
  if (!match) return;
  const uid = match[1].trim();
  const code = match[2].trim().toUpperCase();

  const result = redeemPromocode(uid, code);
  
  if (result.success) {
    bot.sendMessage(chatId, `✅ *Success!* \n\n*Reward:* ${result.reward}\n*UID:* ${uid}\n\nYour reward will be sent to your in-game mailbox within 24 hours.`, { parse_mode: "Markdown" });
  } else {
    bot.sendMessage(chatId, `❌ *Error:* ${result.message}`);
  }
});

// Shared redemption logic
function redeemPromocode(uid: string, code: string) {
  if (!uid || uid.length < 8 || uid.length > 12) {
    return { success: false, message: "Invalid UID. Must be 8-12 digits." };
  }

  const promo = db.prepare("SELECT * FROM promocodes WHERE code = ? AND is_active = 1").get(code) as any;
  if (!promo) {
    return { success: false, message: "Invalid or expired promocode." };
  }

  // Check global usage limit
  if (promo.max_uses > 0) {
    const totalUses = db.prepare("SELECT COUNT(*) as count FROM redemptions WHERE promocode_id = ?").get(promo.id) as { count: number };
    if (totalUses.count >= promo.max_uses) {
      return { success: false, message: "This promocode has reached its maximum usage limit." };
    }
  }

  // Check per-user usage limit
  if (promo.max_uses_per_user > 0) {
    const userUses = db.prepare("SELECT COUNT(*) as count FROM redemptions WHERE uid = ? AND promocode_id = ?").get(uid, promo.id) as { count: number };
    if (userUses.count >= promo.max_uses_per_user) {
      return { success: false, message: "You have already reached the redemption limit for this promocode." };
    }
  } else {
    // Default: one redemption per UID if not specified
    const existing = db.prepare("SELECT * FROM redemptions WHERE uid = ? AND promocode_id = ?").get(uid, promo.id);
    if (existing) {
      return { success: false, message: "This promocode has already been redeemed for this account." };
    }
  }

  // Record redemption
  db.prepare("INSERT INTO redemptions (uid, promocode_id) VALUES (?, ?)").run(uid, promo.id);

  return { success: true, reward: promo.reward_name, giftImage: promo.gift_image, points: promo.points };
}

// API Routes
app.use(express.json({ limit: '50mb' }));

app.post("/api/redeem", (req, res) => {
  const { uid, promocode } = req.body;
  const result = redeemPromocode(uid, promocode.toUpperCase());
  res.json(result);
});

app.get("/api/promocodes", (req, res) => {
  const promos = db.prepare("SELECT * FROM promocodes WHERE is_active = 1").all();
  res.json(promos);
});

app.post("/api/admin/promocodes", (req, res) => {
  const { code, reward_name, reward_type, points, gift_image, max_uses, max_uses_per_user, source_site } = req.body;
  try {
    db.prepare("INSERT INTO promocodes (code, reward_name, reward_type, points, gift_image, max_uses, max_uses_per_user, source_site) VALUES (?, ?, ?, ?, ?, ?, ?, ?)").run(
      code.toUpperCase(), reward_name, reward_type, points, gift_image, max_uses, max_uses_per_user, source_site || 'Official'
    );
    res.json({ success: true });
  } catch (e: any) {
    res.status(400).json({ success: false, message: e.message });
  }
});

app.delete("/api/admin/promocodes/:code", (req, res) => {
  const promo = db.prepare("SELECT id FROM promocodes WHERE code = ?").get(req.params.code) as { id: number } | undefined;
  if (promo) {
    const deleteRedemptions = db.prepare("DELETE FROM redemptions WHERE promocode_id = ?");
    const deletePromo = db.prepare("DELETE FROM promocodes WHERE id = ?");
    
    const transaction = db.transaction(() => {
      deleteRedemptions.run(promo.id);
      deletePromo.run(promo.id);
    });
    
    transaction();
  }
  res.json({ success: true });
});

app.get("/api/news", (req, res) => {
  const news = db.prepare("SELECT * FROM news ORDER BY id DESC").all();
  res.json(news);
});

app.post("/api/admin/news", (req, res) => {
  const { title, excerpt, image, category } = req.body;
  const date = new Date().toISOString().split('T')[0];
  db.prepare("INSERT INTO news (title, excerpt, date, image, category) VALUES (?, ?, ?, ?, ?)").run(title, excerpt, date, image, category);
  res.json({ success: true });
});

app.delete("/api/admin/news/:id", (req, res) => {
  db.prepare("DELETE FROM news WHERE id = ?").run(req.params.id);
  res.json({ success: true });
});

app.get("/api/channels", (req, res) => {
  const channels = db.prepare("SELECT * FROM channels").all();
  res.json(channels);
});

app.post("/api/admin/channels", (req, res) => {
  const { name, url } = req.body;
  db.prepare("INSERT INTO channels (name, url) VALUES (?, ?)").run(name, url);
  res.json({ success: true });
});

app.delete("/api/admin/channels/:id", (req, res) => {
  db.prepare("DELETE FROM channels WHERE id = ?").run(req.params.id);
  res.json({ success: true });
});

app.get("/api/settings", (req, res) => {
  const settings = db.prepare("SELECT * FROM settings").all();
  const settingsObj = settings.reduce((acc: any, curr: any) => {
    acc[curr.key] = curr.value;
    return acc;
  }, {});
  res.json(settingsObj);
});

app.post("/api/admin/settings", (req, res) => {
  const { key, value } = req.body;
  db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)").run(key, value);
  res.json({ success: true });
});

// Vite middleware for development
async function startServer() {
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

// Global error handlers to keep the server running 24/7
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

startServer();
