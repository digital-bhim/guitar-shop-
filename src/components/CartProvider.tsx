"use client";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { Product } from "@/data/products";

export type CartItem = { product: Product; quantity: number };
type CartContextType = {
  items: CartItem[]; count: number; subtotal: number;
  add: (p: Product, q?: number) => void; remove: (slug: string) => void;
  update: (slug: string, q: number) => void; clear: () => void;
};
const CartContext = createContext<CartContextType | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);
  useEffect(() => { queueMicrotask(() => { try { setItems(JSON.parse(localStorage.getItem("ngh-cart") || "[]")); } catch {} setReady(true); }); }, []);
  useEffect(() => { if (ready) localStorage.setItem("ngh-cart", JSON.stringify(items)); }, [items, ready]);
  const value = useMemo(() => ({
    items,
    count: items.reduce((n, i) => n + i.quantity, 0),
    subtotal: items.reduce((n, i) => n + i.product.price * i.quantity, 0),
    add: (product: Product, quantity = 1) => setItems(old => old.some(i => i.product.slug === product.slug) ? old.map(i => i.product.slug === product.slug ? {...i, quantity: Math.min(10, i.quantity + quantity)} : i) : [...old, {product, quantity: Math.min(10, quantity)}]),
    remove: (slug: string) => setItems(old => old.filter(i => i.product.slug !== slug)),
    update: (slug: string, quantity: number) => setItems(old => quantity < 1 ? old.filter(i => i.product.slug !== slug) : old.map(i => i.product.slug === slug ? {...i, quantity: Math.min(10, quantity)} : i)),
    clear: () => setItems([]),
  }), [items]);
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
export const useCart = () => { const c = useContext(CartContext); if (!c) throw new Error("useCart must be inside CartProvider"); return c; };
