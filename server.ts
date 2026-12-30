import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Database connection pool
  let dbPool: mysql.Pool | null = null;

  // In-memory fallback if database is not configured
  let inMemoryOrders: any[] = [];

  async function getDb() {
    if (!process.env.DB_HOST) {
      return null;
    }
    if (!dbPool) {
      dbPool = mysql.createPool({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
        port: parseInt(process.env.DB_PORT || "3306"),
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0,
      });

      // Initialize table
      try {
        await dbPool.execute(`
          CREATE TABLE IF NOT EXISTS orders (
            id VARCHAR(255) PRIMARY KEY,
            tableNumber INT,
            items TEXT,
            total DECIMAL(10, 2),
            status VARCHAR(50),
            timestamp VARCHAR(50)
          )
        `);
        console.log("Database table 'orders' initialized.");
      } catch (err) {
        console.error("Error initializing database table:", err);
      }
    }
    return dbPool;
  }

  // API Route: Save Order
  app.post("/api/orders", async (req, res) => {
    try {
      const db = await getDb();
      const order = req.body;
      
      if (db) {
        // Basic insert logic (adjust schema as needed)
        await db.execute(
          "INSERT INTO orders (id, tableNumber, items, total, status, timestamp) VALUES (?, ?, ?, ?, ?, ?)",
          [order.id, order.tableNumber, JSON.stringify(order.items), order.total, order.status, order.timestamp]
        );
      } else {
        inMemoryOrders = [order, ...inMemoryOrders];
      }
      
      res.json({ success: true, orderId: order.id });
    } catch (error: any) {
      console.error("Error saving order:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // API Route: Get Orders
  app.get("/api/orders", async (req, res) => {
    try {
      const db = await getDb();
      if (db) {
        const [rows]: any = await db.execute("SELECT * FROM orders ORDER BY timestamp DESC");
        
        // Parse items back from stringified JSON if stored as such
        const orders = rows.map((row: any) => ({
          ...row,
          items: typeof row.items === 'string' ? JSON.parse(row.items) : row.items
        }));
        
        res.json(orders);
      } else {
        res.json(inMemoryOrders);
      }
    } catch (error: any) {
      console.error("Error fetching orders:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // API Route: Update Order
  app.put("/api/orders/:id", async (req, res) => {
    try {
      const db = await getDb();
      const { id } = req.params;
      const order = req.body;
      
      if (db) {
        await db.execute(
          "UPDATE orders SET tableNumber = ?, items = ?, total = ?, status = ? WHERE id = ?",
          [order.tableNumber, JSON.stringify(order.items), order.total, order.status, id]
        );
      } else {
        inMemoryOrders = inMemoryOrders.map(o => o.id === id ? order : o);
      }
      
      res.json({ success: true });
    } catch (error: any) {
      console.error("Error updating order:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // API Route: Delete Order
  app.delete("/api/orders/:id", async (req, res) => {
    try {
      const db = await getDb();
      const { id } = req.params;
      
      if (db) {
        await db.execute("DELETE FROM orders WHERE id = ?", [id]);
      } else {
        inMemoryOrders = inMemoryOrders.filter(o => o.id !== id);
      }
      
      res.json({ success: true });
    } catch (error: any) {
      console.error("Error deleting order:", error);
      res.status(500).json({ error: error.message });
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

startServer().catch(err => {
  console.error("Startup error:", err);
});
