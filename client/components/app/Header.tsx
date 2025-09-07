import { Link, NavLink, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

export function Header() {
  const { user, logout } = useAuth();
  const { data } = useQuery({ queryKey: ["cart"], queryFn: api.getCart });
  const count = data?.cart?.lines?.reduce((sum, l) => sum + l.qty, 0) ?? 0;
  const location = useLocation();

  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur bg-white/70 border-b">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-400 to-emerald-600 text-white font-bold">A</span>
          <span className="font-extrabold text-xl tracking-tight">Arcadia</span>
        </Link>
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
          <NavLink to="/" className={({ isActive }) => (isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground")}>Shop</NavLink>
          <NavLink to="/cart" className={({ isActive }) => (isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground")}>Cart</NavLink>
        </nav>
        <div className="flex items-center gap-4">
          <Link to="/cart" className="relative inline-flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
              <path d="M2.25 2.25a.75.75 0 000 1.5h1.386c.17 0 .318.114.362.279l2.262 8.482A2.25 2.25 0 008.45 14.25h7.592a2.25 2.25 0 002.189-1.662l1.634-6.531A.75.75 0 0019.15 5.25H6.487l-.5-1.874A1.875 1.875 0 004.636 2.25H2.25z" />
              <path d="M8.25 20.25a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM19.5 20.25a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z" />
            </svg>
            {count > 0 && (
              <span className="absolute -top-1 -right-2 min-w-5 h-5 rounded-full bg-primary text-white text-xs grid place-items-center px-1">
                {count}
              </span>
            )}
          </Link>
          {user ? (
            <button onClick={logout} className="inline-flex items-center rounded-md bg-foreground text-white px-3 py-2 text-sm font-semibold hover:opacity-90">
              Logout
            </button>
          ) : (
            location.pathname === "/login" ? (
              <Link to="/signup" className="inline-flex items-center rounded-md bg-foreground text-white px-3 py-2 text-sm font-semibold hover:opacity-90">Sign up</Link>
            ) : (
              <Link to="/login" className="inline-flex items-center rounded-md bg-foreground text-white px-3 py-2 text-sm font-semibold hover:opacity-90">Log in</Link>
            )
          )}
        </div>
      </div>
    </header>
  );
}
