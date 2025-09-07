/**
 * Shared types between client and server
 */

export interface DemoResponse {
  message: string;
}

export interface UserDTO {
  id: string;
  name: string;
  email: string;
  role: "user" | "admin";
}

export interface AuthResponse {
  token: string;
  user: UserDTO;
}

export interface ItemDTO {
  id: string;
  name: string;
  description: string;
  price: number; // cents
  imageUrl: string;
  category: string;
  createdAt: number;
}

export interface ListItemsResponse {
  items: ItemDTO[];
}

export interface CategoriesResponse {
  categories: string[];
}

export interface CartLineDTO {
  itemId: string;
  qty: number;
}

export interface CartResponse {
  cart: {
    id: string;
    lines: CartLineDTO[];
    items: ItemDTO[];
    updatedAt: number;
  };
}
