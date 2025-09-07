import { RequestHandler } from "express";
import { addItem, deleteItem, getDB, updateItem } from "../storage";
import { Item } from "../types";

export const listItems: RequestHandler = async (req, res) => {
  const { q, category, priceMin, priceMax } = req.query as Record<string, string | undefined>;
  const db = await getDB();
  let items = db.items.slice();
  if (q) {
    const term = q.toLowerCase();
    items = items.filter(
      (i) => i.name.toLowerCase().includes(term) || i.description.toLowerCase().includes(term),
    );
  }
  if (category) {
    const cats = category.split(",").map((c) => c.trim().toLowerCase());
    items = items.filter((i) => cats.includes(i.category.toLowerCase()));
  }
  const min = priceMin ? parseInt(priceMin, 10) : undefined;
  const max = priceMax ? parseInt(priceMax, 10) : undefined;
  if (min !== undefined) items = items.filter((i) => i.price >= min);
  if (max !== undefined) items = items.filter((i) => i.price <= max);
  return res.json({ items });
};

export const categories: RequestHandler = async (_req, res) => {
  const db = await getDB();
  const cats = [...new Set(db.items.map((i) => i.category))].sort();
  res.json({ categories: cats });
};

export const createItem: RequestHandler = async (req, res) => {
  const { name, description, price, imageUrl, category } = req.body as Omit<Item, "id" | "createdAt">;
  if (!name || !description || !price || !imageUrl || !category)
    return res.status(400).json({ error: "Missing required fields" });
  const priceNum = Number(price);
  if (!Number.isFinite(priceNum) || priceNum <= 0)
    return res.status(400).json({ error: "Invalid price" });
  const item = await addItem({ name, description, price: priceNum, imageUrl, category });
  return res.status(201).json({ item });
};

export const updateItemRoute: RequestHandler = async (req, res) => {
  const { id } = req.params as { id: string };
  const patch = req.body as Partial<Omit<Item, "id">>;
  const updated = await updateItem(id, patch);
  if (!updated) return res.status(404).json({ error: "Not found" });
  return res.json({ item: updated });
};

export const deleteItemRoute: RequestHandler = async (req, res) => {
  const { id } = req.params as { id: string };
  const ok = await deleteItem(id);
  if (!ok) return res.status(404).json({ error: "Not found" });
  return res.status(204).send();
};
