import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("database.sqlite");

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS stock (
    id TEXT PRIMARY KEY,
    brand TEXT,
    model TEXT,
    condition TEXT,
    price REAL,
    wholesalePrice REAL,
    quantity INTEGER,
    specs TEXT,
    image TEXT,
    status TEXT
  );

  CREATE TABLE IF NOT EXISTS dealers (
    id TEXT PRIMARY KEY,
    shopName TEXT,
    mobileNumber TEXT,
    joinedDate TEXT
  );

  CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    items TEXT,
    totalAmount REAL,
    paymentMethod TEXT,
    trackingId TEXT,
    deliveryDate TEXT,
    timestamp INTEGER
  );

  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    identifier TEXT UNIQUE,
    password TEXT,
    role TEXT,
    name TEXT
  );
`);

// Migration: Ensure wholesalePrice column exists in stock table
try {
  const tableInfo = db.prepare("PRAGMA table_info(stock)").all() as any[];
  const hasWholesalePrice = tableInfo.some(col => col.name === 'wholesalePrice');
  if (!hasWholesalePrice) {
    db.exec("ALTER TABLE stock ADD COLUMN wholesalePrice REAL DEFAULT 0");
    console.log("Added wholesalePrice column to stock table");
  }
} catch (e) {
  console.error("Migration error:", e);
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '50mb' }));

  // Auth Routes
  app.post("/api/auth/register", (req, res) => {
    const { identifier, password, role, name } = req.body;
    try {
      const id = Date.now().toString();
      const stmt = db.prepare(`
        INSERT INTO users (id, identifier, password, role, name)
        VALUES (?, ?, ?, ?, ?)
      `);
      stmt.run(id, identifier, password, role, name);
      res.json({ success: true, user: { id, identifier, role, name } });
    } catch (error: any) {
      if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
        res.status(400).json({ error: "User already exists" });
      } else {
        res.status(500).json({ error: "Internal server error" });
      }
    }
  });

  app.post("/api/auth/login", (req, res) => {
    const { identifier, password } = req.body;
    
    // Check users table first (Customers/Admin)
    const user = db.prepare("SELECT * FROM users WHERE identifier = ? AND password = ?").get(identifier, password) as any;
    if (user) {
      res.json({ success: true, user: { id: user.id, identifier: user.identifier, role: user.role, name: user.name } });
      return;
    }

    // Check dealers table (Shop Name as identifier, Mobile Number as password)
    const dealer = db.prepare("SELECT * FROM dealers WHERE shopName = ? AND mobileNumber = ?").get(identifier, password) as any;
    if (dealer) {
      res.json({ 
        success: true, 
        user: { 
          id: dealer.id, 
          identifier: dealer.shopName, 
          role: 'dealer', 
          name: dealer.shopName 
        } 
      });
      return;
    }

    res.status(401).json({ error: "Invalid credentials" });
  });

  // API Routes
  app.get("/api/stock", (req, res) => {
    const stock = db.prepare("SELECT * FROM stock").all();
    res.json(stock);
  });

  app.post("/api/stock", (req, res) => {
    try {
      const item = req.body;
      const stmt = db.prepare(`
        INSERT OR REPLACE INTO stock (id, brand, model, condition, price, wholesalePrice, quantity, specs, image, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      stmt.run(
        item.id, 
        item.brand || "", 
        item.model || "", 
        item.condition || "New", 
        item.price || 0, 
        item.wholesalePrice || 0, 
        item.quantity || 0, 
        item.specs || "", 
        item.image || "", 
        item.status || "Available"
      );
      res.json({ success: true });
    } catch (error: any) {
      console.error("Database error adding stock:", error);
      res.status(500).json({ error: error.message || "Failed to add stock" });
    }
  });

  app.delete("/api/stock/:id", (req, res) => {
    db.prepare("DELETE FROM stock WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  app.delete("/api/stock", (req, res) => {
    db.prepare("DELETE FROM stock").run();
    res.json({ success: true });
  });

  app.get("/api/dealers", (req, res) => {
    const dealers = db.prepare("SELECT * FROM dealers").all();
    res.json(dealers);
  });

  app.post("/api/dealers", (req, res) => {
    const dealer = req.body;
    const stmt = db.prepare(`
      INSERT OR REPLACE INTO dealers (id, shopName, mobileNumber, joinedDate)
      VALUES (?, ?, ?, ?)
    `);
    stmt.run(dealer.id, dealer.shopName, dealer.mobileNumber, dealer.joinedDate);
    res.json({ success: true });
  });

  app.delete("/api/dealers/:id", (req, res) => {
    db.prepare("DELETE FROM dealers WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  app.get("/api/orders", (req, res) => {
    const orders = db.prepare("SELECT * FROM orders").all();
    const parsedOrders = orders.map((o: any) => ({
      ...o,
      items: JSON.parse(o.items)
    }));
    res.json(parsedOrders);
  });

  app.post("/api/orders", (req, res) => {
    const order = req.body;
    const stmt = db.prepare(`
      INSERT INTO orders (id, items, totalAmount, paymentMethod, trackingId, deliveryDate, timestamp)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    stmt.run(order.id, JSON.stringify(order.items), order.totalAmount, order.paymentMethod, order.trackingId, order.deliveryDate, order.timestamp);
    
    // Update stock quantities
    for (const item of order.items) {
      db.prepare("UPDATE stock SET quantity = quantity - ?, status = CASE WHEN quantity - ? <= 0 THEN 'Sold Out' ELSE status END WHERE id = ?")
        .run(item.cartQuantity, item.cartQuantity, item.id);
    }

    res.json({ success: true });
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
