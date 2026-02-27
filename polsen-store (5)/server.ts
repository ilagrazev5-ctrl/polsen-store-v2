import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";
import helmet from "helmet";
import cors from "cors";
import rateLimit from "express-rate-limit";
import db from "./server/db.ts";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { authenticateToken, isAdmin, AuthRequest } from "./server/middleware/auth.ts";
import Stripe from "stripe";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const JWT_SECRET = process.env.JWT_SECRET || 'polsen_secret_key_123';
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_mock', {
  apiVersion: '2025-01-27' as any,
});

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Trust proxy for rate limiting behind Nginx
  app.set('trust proxy', 1);

  // Seed Admin User
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@polsen.store';
  const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';
  const existingAdmin = db.prepare("SELECT * FROM users WHERE email = ?").get(adminEmail);
  if (!existingAdmin) {
    const hashedPassword = await bcrypt.hash(adminPassword, 10);
    db.prepare("INSERT INTO users (email, password_hash, role, loyalty_points) VALUES (?, ?, 'admin', 1250)").run(adminEmail, hashedPassword);
    console.log(`Admin user created: ${adminEmail}`);
    
    // Seed a gift certificate for the admin
    const adminUser: any = db.prepare("SELECT id FROM users WHERE email = ?").get(adminEmail);
    if (adminUser) {
      db.prepare("INSERT OR IGNORE INTO gift_certificates (user_id, code, balance) VALUES (?, 'POLSEN-WELCOME-2026', 5000)").run(adminUser.id);
    }
  }

  // Cleanup unwanted default product
  db.prepare("DELETE FROM products WHERE name = 'Silk Scarf' AND brand = 'Gucci'").run();

  // Security & Middleware
  app.use(helmet({
    contentSecurityPolicy: false, // Vite needs this disabled in dev
  }));
  app.use(cors());
  app.use(express.json());

  // Rate limiting
  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
    standardHeaders: 'draft-7', // draft-6: `RateLimit-*` headers; draft-7: combined `RateLimit` header
    legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  });
  app.use("/api/", limiter);

  // --- USER PROFILE ROUTES ---
  app.get("/api/user/profile", authenticateToken, (req: AuthRequest, res) => {
    const user = db.prepare("SELECT id, email, role, loyalty_points FROM users WHERE id = ?").get(req.user?.id) as any;
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json(user);
  });

  app.get("/api/user/orders", authenticateToken, (req: AuthRequest, res) => {
    const orders = db.prepare(`
      SELECT o.*, 
             (SELECT JSON_GROUP_ARRAY(
               JSON_OBJECT(
                 'id', p.id,
                 'name', p.name,
                 'brand', p.brand,
                 'price', oi.price,
                 'quantity', oi.quantity,
                 'image', p.image
               )
             ) FROM order_items oi JOIN products p ON oi.product_id = p.id WHERE oi.order_id = o.id) as items
      FROM orders o 
      WHERE o.user_id = ? 
      ORDER BY o.created_at DESC
    `).all(req.user?.id);
    
    res.json(orders.map((o: any) => ({
      ...o,
      items: JSON.parse(o.items || '[]')
    })));
  });

  app.get("/api/user/certificates", authenticateToken, (req: AuthRequest, res) => {
    const certificates = db.prepare("SELECT * FROM gift_certificates WHERE user_id = ? OR user_id IS NULL").all(req.user?.id);
    res.json(certificates);
  });

  // --- AUTH ROUTES ---
  app.post("/api/auth/register", async (req, res) => {
    const { email, password } = req.body;
    try {
      const hashedPassword = await bcrypt.hash(password, 10);
      const result = db.prepare("INSERT INTO users (email, password_hash) VALUES (?, ?)").run(email, hashedPassword);
      res.status(201).json({ message: "User created", id: result.lastInsertRowid });
    } catch (e: any) {
      res.status(400).json({ error: "Email already exists" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    const { email, password } = req.body;
    const user: any = db.prepare("SELECT * FROM users WHERE email = ?").get(email);
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ error: "Invalid credentials" });
    }
    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '24h' });
    res.json({ token, user: { id: user.id, email: user.email, role: user.role } });
  });

  // --- PRODUCT ROUTES ---
  app.get("/api/products", (req, res) => {
    const products = db.prepare("SELECT * FROM products").all();
    res.json(products.map((p: any) => ({
      ...p,
      sizes: JSON.parse(p.sizes || '[]'),
      colors: JSON.parse(p.colors || '[]'),
      is_new: !!p.is_new,
      is_sale: !!p.is_sale
    })));
  });

  app.get("/api/products/:id", (req, res) => {
    const product: any = db.prepare("SELECT * FROM products WHERE id = ?").get(req.params.id);
    if (!product) return res.status(404).json({ error: "Product not found" });
    res.json({
      ...product,
      sizes: JSON.parse(product.sizes || '[]'),
      colors: JSON.parse(product.colors || '[]'),
      is_new: !!product.is_new,
      is_sale: !!product.is_sale
    });
  });

  // --- ADMIN ROUTES ---
  app.post("/api/admin/products", authenticateToken, isAdmin, (req, res) => {
    const { name, brand, section, category, price, image, description, sizes, colors, is_new, is_sale, stock } = req.body;
    const result = db.prepare(`
      INSERT INTO products (name, brand, section, category, price, image, description, sizes, colors, is_new, is_sale, stock)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(name, brand, section, category, price, image, description, JSON.stringify(sizes), JSON.stringify(colors), is_new ? 1 : 0, is_sale ? 1 : 0, stock);
    res.status(201).json({ id: result.lastInsertRowid });
  });

  app.put("/api/admin/products/:id", authenticateToken, isAdmin, (req, res) => {
    const { name, brand, section, category, price, image, description, sizes, colors, is_new, is_sale, stock } = req.body;
    db.prepare(`
      UPDATE products SET name=?, brand=?, section=?, category=?, price=?, image=?, description=?, sizes=?, colors=?, is_new=?, is_sale=?, stock=?
      WHERE id=?
    `).run(name, brand, section, category, price, image, description, JSON.stringify(sizes), JSON.stringify(colors), is_new ? 1 : 0, is_sale ? 1 : 0, stock, req.params.id);
    res.json({ message: "Product updated" });
  });

  app.delete("/api/admin/products/:id", authenticateToken, isAdmin, (req, res) => {
    db.prepare("DELETE FROM products WHERE id = ?").run(req.params.id);
    res.json({ message: "Product deleted" });
  });

  // --- CART ROUTES ---
  app.get("/api/cart", authenticateToken, (req: AuthRequest, res) => {
    const items = db.prepare(`
      SELECT c.id as cart_item_id, c.quantity, c.selected_size, c.selected_color, p.* 
      FROM cart_items c 
      JOIN products p ON c.product_id = p.id 
      WHERE c.user_id = ?
    `).all(req.user?.id);
    
    res.json(items.map((item: any) => ({
      ...item,
      sizes: JSON.parse(item.sizes || '[]'),
      colors: JSON.parse(item.colors || '[]'),
      is_new: !!item.is_new,
      is_sale: !!item.is_sale,
      selectedSize: item.selected_size,
      selectedColor: item.selected_color
    })));
  });

  app.post("/api/cart/sync", authenticateToken, (req: AuthRequest, res) => {
    const { items } = req.body;
    
    // Clear existing cart for user
    db.prepare("DELETE FROM cart_items WHERE user_id = ?").run(req.user?.id);
    
    // Insert new items
    if (items && items.length > 0) {
      const insert = db.prepare("INSERT INTO cart_items (user_id, product_id, quantity, selected_size, selected_color) VALUES (?, ?, ?, ?, ?)");
      const insertMany = db.transaction((items) => {
        for (const item of items) {
          insert.run(req.user?.id, item.id, item.quantity, item.selectedSize || '', item.selectedColor || '');
        }
      });
      insertMany(items);
    }
    
    res.json({ success: true });
  });

  // --- STRIPE & ORDERS ---
  app.post("/api/checkout", authenticateToken, async (req: AuthRequest, res) => {
    const { items } = req.body;
    try {
      // Get or create Stripe Customer
      let user = db.prepare("SELECT * FROM users WHERE id = ?").get(req.user?.id) as any;
      let customerId = user.stripe_customer_id;

      if (!customerId && process.env.STRIPE_SECRET_KEY) {
        try {
          const customer = await stripe.customers.create({
            email: user.email,
          });
          customerId = customer.id;
          db.prepare("UPDATE users SET stripe_customer_id = ? WHERE id = ?").run(customerId, user.id);
        } catch (err) {
          console.error("Failed to create Stripe customer:", err);
          // Continue without customer ID if it fails
        }
      }

      const sessionConfig: any = {
        payment_method_types: ['card'],
        line_items: items.map((item: any) => ({
          price_data: {
            currency: 'rub',
            product_data: { name: item.name },
            unit_amount: item.price * 100,
          },
          quantity: item.quantity,
        })),
        mode: 'payment',
        success_url: `${req.headers.origin}/order-success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${req.headers.origin}/cart`,
      };

      if (customerId) {
        sessionConfig.customer = customerId;
        sessionConfig.payment_intent_data = {
          setup_future_usage: 'on_session',
        };
      } else {
        sessionConfig.customer_email = req.user?.email;
      }

      const session = await stripe.checkout.sessions.create(sessionConfig);

      // Create pending order
      const orderResult = db.prepare("INSERT INTO orders (user_id, total, stripe_session_id) VALUES (?, ?, ?)").run(
        req.user?.id,
        items.reduce((acc: number, item: any) => acc + (item.price * item.quantity), 0),
        session.id
      );

      // Add order items
      const insertItem = db.prepare("INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)");
      const totalAmount = items.reduce((acc: number, item: any) => acc + (item.price * item.quantity), 0);
      for (const item of items) {
        insertItem.run(orderResult.lastInsertRowid, item.id, item.quantity, item.price);
      }

      // Award loyalty points (5% of total)
      const pointsEarned = Math.floor(totalAmount * 0.05);
      db.prepare("UPDATE users SET loyalty_points = loyalty_points + ? WHERE id = ?").run(pointsEarned, req.user?.id);

      // Clear cart after successful checkout session creation
      db.prepare("DELETE FROM cart_items WHERE user_id = ?").run(req.user?.id);

      res.json({ url: session.url });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // --- VITE / STATIC ---
  const distPath = path.join(__dirname, "dist");
  const useStatic = fs.existsSync(distPath) && process.env.NODE_ENV === "production";

  if (!useStatic) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
