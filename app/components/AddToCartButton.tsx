"use client";

import { useEffect, useRef, useState } from "react";
import { useCart } from "./CartProvider";

export default function AddToCartButton({ id }: { id: string }) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  function handleClick() {
    addItem(id);
    setAdded(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setAdded(false), 2500);
  }

  return (
    <>
      <button
        onClick={handleClick}
        className="mt-4 cursor-pointer bg-black px-6 py-3 text-white"
      >
        Add to cart
      </button>
      {added && (
        <p role="status" className="text-[13px] text-black/70">
          Added to your cart
        </p>
      )}
    </>
  );
}
