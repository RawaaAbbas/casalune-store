"use client";

import {
  createContext,
  useContext,
  useSyncExternalStore,
  type ReactNode,
} from "react";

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

export function CartProvider({ children }: { children: ReactNode }) {
  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const items = parse(raw);

  function addItem(id: string) {
    save([...items, id]);
  }

  function removeItem(id: string) {
    const index = items.indexOf(id);
    if (index === -1) return;
    save(items.filter((_, i) => i !== index));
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
