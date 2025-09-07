import { RequestHandler } from "express";
import cookieParser from "cookie-parser";
import { ensureCart, findCartById, getDB, upsertCart } from "../storage";

// Helper to get or create cart based on cookie
export const attachCartCookieMiddleware = [cookieParser()];

async function getOrCreateCartFromReq(req: any, res: any) {
  const cartId = req.cookies?.cartId as string | undefined;
  const cart = await ensureCart(cartId);
  if (!cartId || cartId !== cart.id) {
    res.cookie("cartId", cart.id, { httpOnly: true, sameSite: "lax", maxAge: 1000 * 60 * 60 * 24 * 30 });
  }
  return cart;
}

export const getCart: RequestHandler = async (req, res) => {
  const cart = await getOrCreateCartFromReq(req, res);
  const db = await getDB();
  const lines = cart.lines
    .map((l) => ({ ...l, item: db.items.find((i) => i.id === l.itemId) }))
    .filter((l) => !!l.item);
  return res.json({
    cart: {
      id: cart.id,
      lines: lines.map((l) => ({ itemId: l.itemId, qty: l.qty })),
      items: lines.map((l) => l.item),
      updatedAt: cart.updatedAt,
    },
  });
};

export const addToCart: RequestHandler = async (req, res) => {
  const { itemId, qty } = req.body as { itemId: string; qty?: number };
  if (!itemId) return res.status(400).json({ error: "itemId is required" });
  const q = qty && qty > 0 ? Math.floor(qty) : 1;
  const cart = await getOrCreateCartFromReq(req, res);
  const existing = cart.lines.find((l) => l.itemId === itemId);
  if (existing) existing.qty += q;
  else cart.lines.push({ itemId, qty: q });
  cart.updatedAt = Date.now();
  await upsertCart(cart);
  const db = await getDB();
  const lines = cart.lines
    .map((l) => ({ ...l, item: db.items.find((i) => i.id === l.itemId) }))
    .filter((l) => !!l.item);
  return res.json({
    cart: {
      id: cart.id,
      lines: lines.map((l) => ({ itemId: l.itemId, qty: l.qty })),
      items: lines.map((l) => l.item),
      updatedAt: cart.updatedAt,
    },
  });
};

export const updateCart: RequestHandler = async (req, res) => {
  const { itemId, qty } = req.body as { itemId: string; qty: number };
  if (!itemId || qty === undefined) return res.status(400).json({ error: "itemId and qty are required" });
  const cart = await getOrCreateCartFromReq(req, res);
  const line = cart.lines.find((l) => l.itemId === itemId);
  if (!line) return res.status(404).json({ error: "Item not in cart" });
  if (qty <= 0) cart.lines = cart.lines.filter((l) => l.itemId !== itemId);
  else line.qty = Math.floor(qty);
  cart.updatedAt = Date.now();
  await upsertCart(cart);
  const db = await getDB();
  const lines = cart.lines
    .map((l) => ({ ...l, item: db.items.find((i) => i.id === l.itemId) }))
    .filter((l) => !!l.item);
  return res.json({
    cart: {
      id: cart.id,
      lines: lines.map((l) => ({ itemId: l.itemId, qty: l.qty })),
      items: lines.map((l) => l.item),
      updatedAt: cart.updatedAt,
    },
  });
};

export const removeFromCart: RequestHandler = async (req, res) => {
  const { itemId } = req.body as { itemId: string };
  if (!itemId) return res.status(400).json({ error: "itemId is required" });
  const cart = await getOrCreateCartFromReq(req, res);
  cart.lines = cart.lines.filter((l) => l.itemId !== itemId);
  cart.updatedAt = Date.now();
  await upsertCart(cart);
  const db = await getDB();
  const lines = cart.lines
    .map((l) => ({ ...l, item: db.items.find((i) => i.id === l.itemId) }))
    .filter((l) => !!l.item);
  return res.json({
    cart: {
      id: cart.id,
      lines: lines.map((l) => ({ itemId: l.itemId, qty: l.qty })),
      items: lines.map((l) => l.item),
      updatedAt: cart.updatedAt,
    },
  });
};
