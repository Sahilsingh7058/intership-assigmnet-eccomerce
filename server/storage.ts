import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";
import { Cart, DB, Item, User } from "./types";

const DATA_PATH = path.resolve(process.cwd(), "server/data.json");

let db: DB | null = null;

async function init() {
  if (db) return;
  try {
    const raw = await fs.readFile(DATA_PATH, "utf-8");
    db = JSON.parse(raw) as DB;
  } catch {
    db = {
      users: [
        // default admin user (password: admin123)
        createUserObject(
          "Admin",
          "admin@example.com",
          await hashPassword("admin123"),
          "admin",
        ),
      ],
      items: seedItems(),
      carts: {},
    } satisfies DB;
    await persist();
  }
}

function seedItems(): Item[] {
  const now = Date.now();
  const items: Item[] = [
    {
      id: crypto.randomUUID(),
      name: "Aurora Hoodie",
      description:
        "Ultra-soft fleece hoodie with a minimalist silhouette and premium trims.",
      price: 6900,
      imageUrl:
        "https://images.unsplash.com/photo-1548883354-7622d0338908?q=80&w=1600&auto=format&fit=crop",
      category: "Apparel",
      createdAt: now,
    },
    {
      id: crypto.randomUUID(),
      name: "Nova Sneakers",
      description:
        "Breathable knit sneakers engineered for all‑day comfort and style.",
      price: 12900,
      imageUrl:
        "https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=1600&auto=format&fit=crop",
      category: "Footwear",
      createdAt: now,
    },
    {
      id: crypto.randomUUID(),
      name: "Orbit Backpack",
      description:
        "Weatherproof everyday carry with padded laptop sleeve and organizer.",
      price: 9900,
      imageUrl:
        "https://images.unsplash.com/photo-1547949003-9792a18a2601?q=80&w=1600&auto=format&fit=crop",
      category: "Accessories",
      createdAt: now,
    },
    {
      id: crypto.randomUUID(),
      name: "Lumen Tee",
      description:
        "Organic cotton tee with tailored fit and garment‑dyed finish.",
      price: 2900,
      imageUrl:
        "https://images.unsplash.com/photo-1520975693416-35a1cbad3d9d?q=80&w=1600&auto=format&fit=crop",
      category: "Apparel",
      createdAt: now,
    },
  ];
  return items;
}

async function persist() {
  if (!db) return;
  await fs.writeFile(DATA_PATH, JSON.stringify(db, null, 2), "utf-8");
}

export async function getDB(): Promise<DB> {
  await init();
  return db as DB;
}

export async function saveDB() {
  await persist();
}

// Password hashing helpers (PBKDF2)
export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.randomBytes(16).toString("hex");
  const iterations = 200000;
  const keylen = 64;
  const digest = "sha512";
  const derived = await new Promise<Buffer>((resolve, reject) => {
    crypto.pbkdf2(password, salt, iterations, keylen, digest, (err, key) => {
      if (err) reject(err);
      else resolve(key);
    });
  });
  return `${salt}:${iterations}:${derived.toString("hex")}`;
}

export async function verifyPassword(
  password: string,
  stored: string,
): Promise<boolean> {
  const [salt, itStr, hashHex] = stored.split(":");
  const iterations = parseInt(itStr, 10);
  const keylen = Buffer.from(hashHex, "hex").length;
  const digest = "sha512";
  const derived = await new Promise<Buffer>((resolve, reject) => {
    crypto.pbkdf2(password, salt, iterations, keylen, digest, (err, key) => {
      if (err) reject(err);
      else resolve(key);
    });
  });
  return crypto.timingSafeEqual(Buffer.from(hashHex, "hex"), derived);
}

function createUserObject(
  name: string,
  email: string,
  passwordHash: string,
  role: "user" | "admin" = "user",
): User {
  return {
    id: crypto.randomUUID(),
    name,
    email: email.toLowerCase(),
    passwordHash,
    role,
    createdAt: Date.now(),
  };
}

export async function createUser(
  name: string,
  email: string,
  password: string,
): Promise<User> {
  const database = await getDB();
  const exists = database.users.find((u) => u.email === email.toLowerCase());
  if (exists) throw new Error("Email already registered");
  const user = createUserObject(name, email, await hashPassword(password));
  database.users.push(user);
  await saveDB();
  return user;
}

export async function findUserByEmail(email: string) {
  const database = await getDB();
  return database.users.find((u) => u.email === email.toLowerCase());
}

export async function upsertCart(cart: Cart) {
  const database = await getDB();
  database.carts[cart.id] = cart;
  await saveDB();
}

export async function findCartById(id: string) {
  const database = await getDB();
  return database.carts[id];
}

export async function ensureCart(id?: string) {
  const database = await getDB();
  if (id && database.carts[id]) return database.carts[id];
  const cart: Cart = { id: crypto.randomUUID(), lines: [], updatedAt: Date.now() };
  database.carts[cart.id] = cart;
  await saveDB();
  return cart;
}

export async function addItem(item: Omit<Item, "id" | "createdAt">) {
  const database = await getDB();
  const newItem: Item = { ...item, id: crypto.randomUUID(), createdAt: Date.now() };
  database.items.push(newItem);
  await saveDB();
  return newItem;
}

export async function updateItem(id: string, patch: Partial<Omit<Item, "id">>) {
  const database = await getDB();
  const idx = database.items.findIndex((i) => i.id === id);
  if (idx === -1) return null;
  database.items[idx] = { ...database.items[idx], ...patch };
  await saveDB();
  return database.items[idx];
}

export async function deleteItem(id: string) {
  const database = await getDB();
  const before = database.items.length;
  database.items = database.items.filter((i) => i.id !== id);
  await saveDB();
  return database.items.length < before;
}
