import type {
  AuthResponse,
  CategoriesResponse,
  CartResponse,
  ListItemsResponse,
} from "@shared/api";

const jsonHeaders = (token?: string): HeadersInit => ({
  "Content-Type": "application/json",
  ...(token ? { Authorization: `Bearer ${token}` } : {}),
});

export const api = {
  signup: async (name: string, email: string, password: string) => {
    const res = await fetch("/api/auth/signup", {
      method: "POST",
      headers: jsonHeaders(),
      body: JSON.stringify({ name, email, password }),
    });
    if (!res.ok) throw new Error((await res.json()).error || "Signup failed");
    return (await res.json()) as AuthResponse;
  },
  login: async (email: string, password: string) => {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: jsonHeaders(),
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) throw new Error((await res.json()).error || "Login failed");
    return (await res.json()) as AuthResponse;
  },
  items: async (params: {
    q?: string;
    category?: string[];
    priceMin?: number;
    priceMax?: number;
  }) => {
    const query = new URLSearchParams();
    if (params.q) query.set("q", params.q);
    if (params.category?.length) query.set("category", params.category.join(","));
    if (params.priceMin !== undefined) query.set("priceMin", String(params.priceMin));
    if (params.priceMax !== undefined) query.set("priceMax", String(params.priceMax));
    const res = await fetch(`/api/items?${query.toString()}`);
    if (!res.ok) throw new Error("Failed to load items");
    return (await res.json()) as ListItemsResponse;
  },
  categories: async () => {
    const res = await fetch(`/api/items/categories`);
    if (!res.ok) throw new Error("Failed to load categories");
    return (await res.json()) as CategoriesResponse;
  },
  getCart: async () => {
    const res = await fetch("/api/cart");
    if (!res.ok) throw new Error("Failed to load cart");
    return (await res.json()) as CartResponse;
  },
  addToCart: async (itemId: string, qty = 1) => {
    const res = await fetch("/api/cart/add", {
      method: "POST",
      headers: jsonHeaders(),
      body: JSON.stringify({ itemId, qty }),
    });
    if (!res.ok) throw new Error("Failed to add to cart");
    return (await res.json()) as CartResponse;
  },
  updateCart: async (itemId: string, qty: number) => {
    const res = await fetch("/api/cart/update", {
      method: "POST",
      headers: jsonHeaders(),
      body: JSON.stringify({ itemId, qty }),
    });
    if (!res.ok) throw new Error("Failed to update cart");
    return (await res.json()) as CartResponse;
  },
  removeFromCart: async (itemId: string) => {
    const res = await fetch("/api/cart/remove", {
      method: "POST",
      headers: jsonHeaders(),
      body: JSON.stringify({ itemId }),
    });
    if (!res.ok) throw new Error("Failed to remove from cart");
    return (await res.json()) as CartResponse;
  },
};
