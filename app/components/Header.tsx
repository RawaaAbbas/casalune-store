"use client";

import { useState, useEffect, useSyncExternalStore } from "react";
import Link from "next/link";
import { useCart } from "./CartProvider";
import { useWishlist } from "./WishlistProvider";
import type { Product } from "../lib/products";
import MegaMenu from "./MegaMenu";
import type { Category } from "../data/menus";
import { logout } from "../actions/auth";

const icon = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  className: "h-[18px] w-[18px]",
};

const links = [
  "The Luna Bag",
  "New In",
  "Bags",
  "Women",
  "Men",
  "Gifts",
  "Explore",
];

const noopSubscribe = () => () => {};

// The browser's back arrow should bring back the menu that was open when the
// visitor left the page. We remember it just before a menu link is followed.
const MENU_KEY = "casalune-last-menu";

function rememberMenu(menu: string) {
  try {
    sessionStorage.setItem(
      MENU_KEY,
      JSON.stringify({ url: location.pathname + location.search, menu }),
    );
  } catch {
    // Storage can be blocked. The menu then simply stays closed after going back.
  }
}

export default function Header({
  userEmail,
  products,
  menus,
  isAdmin = false,
}: {
  userEmail: string | null;
  products: Product[];
  menus: Record<string, Category[]>;
  isAdmin?: boolean;
}) {
  const [open, setOpen] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const { items, removeItem } = useCart();
  const mounted = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
  const { items: wishlistItems, toggle: toggleWishlist } = useWishlist();
  const savedProducts = products.filter((p) => wishlistItems.includes(p.id));

  const lines = products
    .map((p) => ({
      product: p,
      qty: items.filter((id) => id === p.id).length,
    }))
    .filter((line) => line.qty > 0);

  const total = lines.reduce(
    (sum, line) => sum + line.product.price * line.qty,
    0,
  );

  const results = query.trim()
    ? products
        .filter((p) =>
          p.name.toLowerCase().includes(query.trim().toLowerCase()),
        )
        .slice(0, 5)
    : [];

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(null);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Back or forward: if we return to the page we left from a menu, reopen it.
  useEffect(() => {
    function onPopState() {
      try {
        const saved: { url: string; menu: string } | null = JSON.parse(
          sessionStorage.getItem(MENU_KEY) ?? "null",
        );
        if (
          saved &&
          saved.url === location.pathname + location.search &&
          menus[saved.menu]
        ) {
          sessionStorage.removeItem(MENU_KEY);
          setOpen(saved.menu);
        }
      } catch {
        // Ignore unreadable storage.
      }
    }
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [menus]);

  function toggle(name: string) {
    setOpen(open === name ? null : name);
  }

  return (
    <header className="relative bg-white">
      <div className="relative z-40 flex items-center justify-between bg-white px-6 py-5">
        <div className="flex items-center gap-10">
          <Link
            href="/"
            onClick={() => setOpen(null)}
            className="text-2xl font-bold uppercase tracking-tight"
          >
            Casalune
          </Link>

          <nav className="hidden gap-6 text-[13px] md:flex">
            {links.map((name) => (
              <button
                key={name}
                aria-expanded={open === name}
                onClick={() => toggle(name)}
                className={`cursor-pointer ${
                  open === name ? "underline underline-offset-4" : ""
                }`}
              >
                {name}
              </button>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-4 text-[13px] md:gap-6">
          <button
            aria-label="Search"
            aria-expanded={open === "search"}
            onClick={() => toggle("search")}
            className="cursor-pointer"
          >
            <svg {...icon}>
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-4-4" />
            </svg>
          </button>
          <button
            aria-label="Account"
            aria-expanded={open === "account"}
            onClick={() => toggle("account")}
            className="hidden cursor-pointer md:block"
          >
            {userEmail ? (
              <span className="grid size-7 place-items-center rounded-full bg-moon text-[13px] font-medium text-night transition-transform duration-200 hover:scale-110 motion-safe:animate-moon-rise">
                {userEmail.charAt(0).toUpperCase()}
              </span>
            ) : (
              <svg {...icon}>
                <circle cx="12" cy="8" r="4" />
                <path d="M4 21c0-4 4-6 8-6s8 2 8 6" />
              </svg>
            )}
          </button>
          <button
            aria-label="Wishlist"
            aria-expanded={open === "wishlist"}
            onClick={() => toggle("wishlist")}
            className="hidden cursor-pointer md:block"
          >
            <svg {...icon}>
              <path d="M12 21s-8-5.5-8-11a4.5 4.5 0 0 1 8-2.5A4.5 4.5 0 0 1 20 10c0 5.5-8 11-8 11z" />
            </svg>
          </button>
          <button
            aria-expanded={open === "cart"}
            onClick={() => toggle("cart")}
            className={`cursor-pointer ${
              open === "cart" ? "underline underline-offset-4" : ""
            }`}
          >
            <span className="hidden md:inline">Shopping cart</span>
            <span className="md:hidden">Cart</span> (
            {mounted ? items.length : 0})
          </button>
          <button
            aria-label="Menu"
            aria-expanded={open === "menu"}
            onClick={() => toggle("menu")}
            className="cursor-pointer md:hidden"
          >
            <svg {...icon}>
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <div
          className={`absolute left-0 right-0 top-full z-40 border-t border-black/10 bg-white px-6 py-8 ${
            menus[open] ? "" : "min-h-screen"
          }`}
        >
          <div className="flex justify-end">
            <button
              onClick={() => setOpen(null)}
              aria-label="Close menu"
              className="cursor-pointer text-2xl leading-none"
            >
              ×
            </button>
          </div>

          {menus[open] && (
            <MegaMenu
              key={open}
              categories={menus[open]}
              section={open}
              onNavigate={() => {
                rememberMenu(open);
                setOpen(null);
              }}
            />
          )}
          {open === "menu" && (
            <ul className="space-y-4 text-[15px]">
              {links.map((name) => (
                <li key={name}>
                  <button
                    onClick={() => setOpen(name)}
                    className="cursor-pointer"
                  >
                    {name}
                  </button>
                </li>
              ))}

              <li>
                <button
                  onClick={() => setOpen("account")}
                  className="cursor-pointer"
                >
                  Account
                </button>
              </li>
              <li>
                <button
                  onClick={() => setOpen("wishlist")}
                  className="cursor-pointer"
                >
                  Wishlist
                </button>
              </li>
            </ul>
          )}

          {open === "search" && (
            <div className="max-w-xl text-[13px]">
              <input
                autoFocus
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search for a product"
                className="w-full border-b border-black/30 py-2 outline-none"
              />

              {query.trim() && results.length === 0 && (
                <p className="mt-4 text-black/50">No results for {query}</p>
              )}

              <ul className="mt-4 space-y-3">
                {results.map((product) => (
                  <li key={product.id}>
                    <Link
                      href={`/products/${product.id}`}
                      onClick={() => setOpen(null)}
                      className="flex items-center justify-between"
                    >
                      <span>{product.name}</span>
                      <span>$ {product.price}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {open === "account" && (
            <div className="mx-auto flex w-full max-w-xs flex-col gap-5 py-6 text-center text-[13px]">
              {userEmail ? (
                <div className="bg-night px-8 py-10 text-chalk">
                  <div className="mx-auto w-fit rounded-full motion-safe:animate-halo">
                    <div className="grid size-16 place-items-center rounded-full bg-moon text-2xl font-medium text-night motion-safe:animate-moon-rise">
                      {userEmail.charAt(0).toUpperCase()}
                    </div>
                  </div>

                  <p
                    className="mt-6 text-xl motion-safe:animate-fade-in"
                    style={{ animationDelay: "350ms" }}
                  >
                    Welcome back
                  </p>
                  <p
                    className="mt-1 break-all text-[13px] text-chalk/60 motion-safe:animate-fade-in"
                    style={{ animationDelay: "450ms" }}
                  >
                    {userEmail}
                  </p>

                  <div
                    className="mt-8 flex flex-col items-center gap-5 motion-safe:animate-fade-in"
                    style={{ animationDelay: "600ms" }}
                  >
                    <Link
                      href="/account"
                      onClick={() => setOpen(null)}
                      className="relative text-[15px] after:absolute after:-bottom-1 after:left-0 after:h-px after:w-0 after:bg-moon after:transition-all after:duration-300 hover:after:w-full"
                    >
                      My account
                    </Link>
                    {isAdmin && (
                      <Link
                        href="/admin"
                        onClick={() => setOpen(null)}
                        className="relative text-[15px] after:absolute after:-bottom-1 after:left-0 after:h-px after:w-0 after:bg-moon after:transition-all after:duration-300 hover:after:w-full"
                      >
                        Admin
                      </Link>
                    )}
                    <form action={logout} className="w-full">
                      <button
                        type="submit"
                        className="group relative w-full cursor-pointer overflow-hidden border border-chalk/40 py-3 text-[14px] transition-colors duration-300 hover:text-night"
                      >
                        <span className="absolute inset-0 translate-y-full bg-moon transition-transform duration-300 group-hover:translate-y-0" />
                        <span className="relative">Sign out</span>
                      </button>
                    </form>
                  </div>
                </div>
              ) : (
                <>
                  <p>Sign in to see your orders and wishlist.</p>
                  <Link
                    href="/login"
                    onClick={() => setOpen(null)}
                    className="underline underline-offset-4"
                  >
                    Sign in / Create account
                  </Link>
                </>
              )}
            </div>
          )}

          {open === "wishlist" && savedProducts.length === 0 && (
            <p className="text-[13px]">Your wishlist is empty.</p>
          )}

          {open === "wishlist" && savedProducts.length > 0 && (
            <div className="max-w-xl text-[13px]">
              {savedProducts.map((product) => (
                <div
                  key={product.id}
                  className="flex items-center justify-between border-b border-black/10 py-3"
                >
                  <Link
                    href={`/products/${product.id}`}
                    onClick={() => setOpen(null)}
                    className="flex items-center gap-4"
                  >
                    <div
                      className="h-16 w-12"
                      style={{ backgroundColor: product.color }}
                    />
                    <span>{product.name}</span>
                  </Link>
                  <div className="flex items-center gap-6">
                    <span>$ {product.price}</span>
                    <button
                      onClick={() => toggleWishlist(product.id)}
                      className="cursor-pointer underline underline-offset-4"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {open === "cart" && lines.length === 0 && (
            <p className="text-[13px]">Your shopping cart is empty.</p>
          )}

          {open === "cart" && lines.length > 0 && (
            <div className="max-w-xl text-[13px]">
              {lines.map(({ product, qty }) => (
                <div
                  key={product.id}
                  className="flex items-center justify-between border-b border-black/10 py-3"
                >
                  <div className="flex items-center gap-4">
                    <div
                      className="h-16 w-12"
                      style={{ backgroundColor: product.color }}
                    />
                    <div>
                      <p>{product.name}</p>
                      <p className="text-black/50">Qty {qty}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-6">
                    <p>$ {product.price * qty}</p>
                    <button
                      onClick={() => removeItem(product.id)}
                      className="cursor-pointer underline underline-offset-4"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
              <p className="mt-4 flex justify-between">
                <span>Total</span>
                <span>$ {total}</span>
              </p>
            </div>
          )}
        </div>
      )}

      {open && (
        <div
          onClick={() => setOpen(null)}
          aria-hidden="true"
          className="fixed inset-0 z-30 bg-white"
        />
      )}
    </header>
  );
}
