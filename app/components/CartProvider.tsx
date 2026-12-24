"use client";

import {
  createContext,
  useContext,
  useSyncExternalStore,
  type ReactNode,
} from "react";

import { addCartItem, removeCartItem } from "../actions/cart";

const KEY = "casalune-cart";

type CartContextType = {
  items: string[];
  addItem: (id: string) => void;
  removeItem: (id: string) => void;
};

const CartContext = createContext<CartContextType | null>(null);

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener("cart-change", onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener("cart-change", onChange);
  };
}

function getSnapshot() {
  return localStorage.getItem(KEY) ?? "[]";
}

function getServerSnapshot() {
  return "[]";
}

function parse(raw: string): string[] {
  try {
    const data = JSON.parse(raw);
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function save(items: string[]) {
  localStorage.setItem(KEY, JSON.stringify(items));
  window.dispatchEvent(new Event("cart-change"));
}

// Used by CartSync to read and replace the cart kept in this browser.
export function readLocalCart(): string[] {
  return parse(localStorage.getItem(KEY) ?? "[]");
}

export function writeLocalCart(items: string[]) {
  save(items);
}

export function CartProvider({ children }: { children: ReactNode }) {
  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const items = parse(raw);

  function addItem(id: string) {
    save([...items, id]);
    // Saved in the account too. The server ignores visitors who are not signed in.
    addCartItem(id).catch(() => {});
  }

  function removeItem(id: string) {
    const index = items.indexOf(id);
    if (index === -1) return;
    save(items.filter((_, i) => i !== index));
    removeCartItem(id).catch(() => {});
  }

  return (
    <CartContext.Provider value={{ items, addItem, removeItem }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}
