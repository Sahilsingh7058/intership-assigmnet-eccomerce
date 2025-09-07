export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string; // format: salt:iterations:hash
  role: "user" | "admin";
  createdAt: number;
}

export interface Item {
  id: string;
  name: string;
  description: string;
  price: number; // cents
  imageUrl: string;
  category: string;
  createdAt: number;
}

export interface CartLine {
  itemId: string;
  qty: number;
}

export interface Cart {
  id: string;
  userId?: string; // optional link to user
  lines: CartLine[];
  updatedAt: number;
}

export interface DB {
  users: User[];
  items: Item[];
  carts: Record<string, Cart>;
}
