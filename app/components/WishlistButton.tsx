"use client";

import { useWishlist } from "./WishlistProvider";

export default function WishlistButton({ id }: { id: string }) {
  const { has, toggle } = useWishlist();
  const saved = has(id);

  return (
    <button
      onClick={() => toggle(id)}
      aria-pressed={saved}
      className="w-full cursor-pointer border border-black py-3 text-[13px]"
    >
      {saved ? "Remove from wishlist" : "Add to wishlist"}
    </button>
  );
}
