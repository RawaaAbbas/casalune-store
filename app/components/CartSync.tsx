"use client";

import { useEffect, useRef } from "react";
import { syncCart } from "../actions/cart";
import { readLocalCart, writeLocalCart } from "./CartProvider";

// Set once the cart kept in this browser has been merged into the account cart.
const SYNCED_KEY = "casalune-cart-synced";

export default function CartSync({ signedIn }: { signedIn: boolean }) {
  const wasSignedIn = useRef(false);

  useEffect(() => {
    if (signedIn) {
      wasSignedIn.current = true;
      // First time after signing in: merge the cart built as a guest.
      // After that the account cart is the truth, so nothing local is sent.
      const alreadyMerged = localStorage.getItem(SYNCED_KEY) === "1";
      syncCart(alreadyMerged ? [] : readLocalCart())
        .then((items) => {
          if (!items) return;
          localStorage.setItem(SYNCED_KEY, "1");
          writeLocalCart(items);
        })
        .catch(() => {});
    } else {
      localStorage.removeItem(SYNCED_KEY);
      if (wasSignedIn.current) {
        // Signed out: the next visitor must not see this cart.
        wasSignedIn.current = false;
        writeLocalCart([]);
      }
    }
  }, [signedIn]);

  return null;
}
