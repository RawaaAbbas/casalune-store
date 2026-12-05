"use client";

import { useCart } from "./CartProvider";

export default function AddToCartButton({ id }: { id: string }) {
  const { addItem } = useCart();

  return (
    <button
      onClick={() => addItem(id)}
      className="mt-4 cursor-pointer bg-black px-6 py-3 text-white"
    >
      Add to cart
    </button>
  );
}
