"use client";

import {
  createContext,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";

import { setWishlistItem } from "../actions/wishlist";

const KEY = "casalune-wishlist";

type WishlistValue = {
  items: string[];
  has: (id: string) => boolean;
  toggle: (id: string) => void;
};

const WishlistContext = createContext<WishlistValue | null>(null);

function subscribe(callback: () => void) {
  window.addEventListener("wishlist-change", callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener("wishlist-change", callback);
    window.removeEventListener("storage", callback);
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

export function readLocalWishlist(): string[] {
  return parse(localStorage.getItem(KEY) ?? "[]");
}

export function writeLocalWishlist(ids: string[]) {
  localStorage.setItem(KEY, JSON.stringify(ids));
  window.dispatchEvent(new Event("wishlist-change"));
}

export function WishlistProvider({ children }: { children: ReactNode }) {
  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const items = useMemo(() => parse(raw), [raw]);

  function toggle(id: string) {
    const next = items.includes(id)
      ? items.filter((x) => x !== id)
      : [...items, id];
    localStorage.setItem(KEY, JSON.stringify(next));
    window.dispatchEvent(new Event("wishlist-change"));
    setWishlistItem(id, next.includes(id)).catch(() => {});
  }

  const value: WishlistValue = {
    items,
    has: (id) => items.includes(id),
    toggle,
  };

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error("useWishlist must be used inside WishlistProvider");
  }
  return context;
}
