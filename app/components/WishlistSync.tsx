"use client";

import { useEffect, useRef } from "react";
import { syncWishlist } from "../actions/wishlist";
import { readLocalWishlist, writeLocalWishlist } from "./WishlistProvider";

export default function WishlistSync({ signedIn }: { signedIn: boolean }) {
  const wasSignedIn = useRef(false);

  useEffect(() => {
    if (signedIn) {
      wasSignedIn.current = true;
      syncWishlist(readLocalWishlist())
        .then((ids) => {
          if (ids) writeLocalWishlist(ids);
        })
        .catch(() => {});
    } else if (wasSignedIn.current) {
      wasSignedIn.current = false;
      writeLocalWishlist([]);
    }
  }, [signedIn]);

  return null;
}
