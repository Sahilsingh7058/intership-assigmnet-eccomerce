import "dotenv/config";
import express from "express";
import cors from "cors";
import { handleDemo } from "./routes/demo";
import { signup, login } from "./routes/auth";
import {
  categories,
  createItem,
  deleteItemRoute,
  listItems,
  updateItemRoute,
} from "./routes/items";
import {
  addToCart,
  attachCartCookieMiddleware,
  getCart,
  removeFromCart,
  updateCart,
} from "./routes/cart";
import { requireAdmin, requireAuth } from "./middleware/auth";

export function createServer() {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  // cart cookie parser
  app.use(attachCartCookieMiddleware);

  // Health & demo
  app.get("/api/ping", (_req, res) => {
    const ping = process.env.PING_MESSAGE ?? "ping";
    res.json({ message: ping });
  });
  app.get("/api/demo", handleDemo);

  // Auth
  app.post("/api/auth/signup", signup);
  app.post("/api/auth/login", login);

  // Items (public list + admin CRUD)
  app.get("/api/items", listItems);
  app.get("/api/items/categories", categories);
  app.post("/api/items", requireAuth, requireAdmin, createItem);
  app.put("/api/items/:id", requireAuth, requireAdmin, updateItemRoute);
  app.delete("/api/items/:id", requireAuth, requireAdmin, deleteItemRoute);

  // Cart
  app.get("/api/cart", getCart);
  app.post("/api/cart/add", addToCart);
  app.post("/api/cart/update", updateCart);
  app.post("/api/cart/remove", removeFromCart);

  return app;
}
