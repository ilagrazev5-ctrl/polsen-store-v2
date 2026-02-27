import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("store.db");

// Migration: Check if stock column exists
try {
  db.prepare("SELECT stock FROM products LIMIT 1").get();
} catch (e) {
  console.log("Migrating database: adding stock column to products table");
  try {
    db.exec("ALTER TABLE products ADD COLUMN stock INTEGER DEFAULT 10");
  } catch (err) {
    console.log("Migration failed or column already exists, dropping and recreating table as fallback");
    db.exec("DROP TABLE IF EXISTS products");
  }
}

// Migration: Check if section column exists
try {
  db.prepare("SELECT section FROM products LIMIT 1").get();
} catch (e) {
  console.log("Migrating database: adding section column to products table");
  try {
    db.exec("ALTER TABLE products ADD COLUMN section TEXT DEFAULT 'Женское'");
  } catch (err) {
    console.log("Migration failed or column already exists");
  }
}

// Initialize Schema
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT DEFAULT 'user',
    stripe_customer_id TEXT,
    loyalty_points INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS gift_certificates (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    code TEXT UNIQUE NOT NULL,
    balance REAL NOT NULL,
    status TEXT DEFAULT 'active', -- active, used, expired
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    brand TEXT NOT NULL,
    section TEXT DEFAULT 'Женское',
    category TEXT NOT NULL,
    price REAL NOT NULL,
    image TEXT NOT NULL,
    description TEXT,
    stock INTEGER DEFAULT 10,
    sizes TEXT, -- JSON array
    colors TEXT, -- JSON array
    is_new INTEGER DEFAULT 0,
    is_sale INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS cart_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    product_id INTEGER NOT NULL,
    quantity INTEGER NOT NULL,
    selected_size TEXT,
    selected_color TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
  );

  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    total REAL NOT NULL,
    status TEXT DEFAULT 'pending', -- pending, paid, cancelled
    stripe_session_id TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL,
    product_id INTEGER NOT NULL,
    quantity INTEGER NOT NULL,
    price REAL NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
  );

  CREATE TABLE IF NOT EXISTS system_settings (
    key TEXT PRIMARY KEY,
    value TEXT
  );
`);

// Seed data if not already seeded
const isSeeded = db.prepare("SELECT value FROM system_settings WHERE key = 'seeded'").get() as { value: string } | undefined;

if (!isSeeded) {
  const insert = db.prepare(`
    INSERT INTO products (name, brand, category, price, image, description, sizes, colors, is_new, is_sale, stock)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const products = [
    ["Minimalist Leather Sneakers", "POLSEN", "Footwear", 24000, "https://picsum.photos/seed/shoes1/800/1000", "Premium calfskin leather sneakers with a clean silhouette.", JSON.stringify(["39", "40", "41", "42", "43", "44"]), JSON.stringify(["White", "Black"]), 1, 0, 15],
    ["Oversized Wool Coat", "POLSEN", "Men's Collection", 58000, "https://picsum.photos/seed/coat1/800/1000", "Hand-stitched double-faced wool coat in charcoal grey.", JSON.stringify(["S", "M", "L", "XL"]), JSON.stringify(["Grey", "Navy"]), 1, 0, 8],
    ["Silk Slip Dress", "POLSEN", "Women's Collection", 32000, "https://picsum.photos/seed/dress1/800/1000", "Elegant 100% mulberry silk slip dress with adjustable straps.", JSON.stringify(["XS", "S", "M", "L"]), JSON.stringify(["Champagne", "Black"]), 0, 0, 12],
    ["Cashmere Turtleneck", "POLSEN", "Women's Collection", 21000, "https://picsum.photos/seed/knit1/800/1000", "Ultra-soft Mongolian cashmere sweater for everyday luxury.", JSON.stringify(["S", "M", "L"]), JSON.stringify(["Beige", "Black", "Ivory"]), 0, 1, 20],
    ["Technical Raincoat", "POLSEN", "Men's Collection", 45000, "https://picsum.photos/seed/jacket1/800/1000", "Waterproof and breathable technical fabric with taped seams.", JSON.stringify(["M", "L", "XL"]), JSON.stringify(["Olive", "Black"]), 0, 0, 10],
    ["Leather Chelsea Boots", "POLSEN", "Footwear", 31000, "https://picsum.photos/seed/boots1/800/1000", "Classic Italian leather boots with elastic side panels.", JSON.stringify(["40", "41", "42", "43", "44"]), JSON.stringify(["Brown", "Black"]), 0, 1, 14],
    ["Logo T-Shirt", "Emporio Armani", "Men's Collection", 12000, "https://picsum.photos/seed/armani1/800/1000", "Classic cotton jersey t-shirt with logo print.", JSON.stringify(["S", "M", "L", "XL"]), JSON.stringify(["Black", "White", "Navy"]), 1, 0, 50],
    ["Slim Fit Jeans", "Diesel", "Men's Collection", 18000, "https://picsum.photos/seed/diesel1/800/1000", "Premium denim with a modern slim fit.", JSON.stringify(["30", "32", "34"]), JSON.stringify(["Blue", "Black"]), 0, 0, 25],
  ];

  for (const p of products) {
    insert.run(...p);
  }

  db.prepare("INSERT INTO system_settings (key, value) VALUES ('seeded', 'true')").run();
}

export default db;
