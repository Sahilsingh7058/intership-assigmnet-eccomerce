import { RequestHandler } from "express";
import { createUser, findUserByEmail, verifyPassword } from "../storage";
import { signToken } from "../middleware/auth";

export const signup: RequestHandler = async (req, res) => {
  try {
    const { name, email, password } = req.body as {
      name: string;
      email: string;
      password: string;
    };
    if (!name || !email || !password)
      return res.status(400).json({ error: "Name, email and password are required" });
    const user = await createUser(name, email, password);
    const token = signToken({ sub: user.id, role: user.role });
    return res.status(201).json({
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    });
  } catch (e: any) {
    return res.status(400).json({ error: e?.message ?? "Signup failed" });
  }
};

export const login: RequestHandler = async (req, res) => {
  const { email, password } = req.body as { email: string; password: string };
  if (!email || !password)
    return res.status(400).json({ error: "Email and password are required" });
  const user = await findUserByEmail(email);
  if (!user) return res.status(401).json({ error: "Invalid credentials" });
  const ok = await verifyPassword(password, user.passwordHash);
  if (!ok) return res.status(401).json({ error: "Invalid credentials" });
  const token = signToken({ sub: user.id, role: user.role });
  return res.json({
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  });
};

export const me: RequestHandler = async (req, res) => {
  return res.status(200).json({ ok: true });
};
