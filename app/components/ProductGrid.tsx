"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { Product } from "../lib/products";

const colClasses: Record<number, string> = {
  3: "md:grid-cols-3",
  4: "md:grid-cols-4",
  6: "md:grid-cols-6",
};

// adminActions: optional buttons for each product (by id), shown under its card.
export default function ProductGrid({
  products,
  adminActions,
}: {
  products: Product[];
  adminActions?: Record<string, ReactNode>;
}) {
  const [cols, setCols] = useState(4);
  const [sort, setSort] = useState("default");

  const sorted = [...products].sort((a, b) => {
    if (sort === "low") return a.price - b.price;
    if (sort === "high") return b.price - a.price;
    return 0;
  });

  return (
    <>
      <div className="flex items-center justify-between border-y border-black/10 px-6 py-3 text-[13px]">
        <button className="cursor-pointer">Filters</button>

        <div className="flex items-center gap-6">
          <div className="hidden items-center gap-3 md:flex">
            <span>View by</span>
            {[3, 4, 6].map((n) => (
              <button
                key={n}
                onClick={() => setCols(n)}
                className={`cursor-pointer ${
                  cols === n ? "underline underline-offset-4" : "text-black/50"
                }`}
              >
                {n}
              </button>
            ))}
          </div>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="cursor-pointer bg-transparent outline-none"
          >
            <option value="default">Sort by</option>
            <option value="low">Price: low to high</option>
            <option value="high">Price: high to low</option>
          </select>
        </div>
      </div>

      <section className={`grid grid-cols-2 ${colClasses[cols]}`}>
        {sorted.map((product, index) => (
          <div key={product.id}>
            <Link href={`/products/${product.id}`} className="block">
              <div
                className="relative aspect-[3/4]"
                style={{ backgroundColor: product.color }}
              >
                {product.image && (
                  <Image
                    src={product.image}
                    alt={product.name}
                    fill
                    sizes="(min-width: 768px) 33vw, 50vw"
                    loading={index < 4 ? "eager" : "lazy"}
                    className="object-cover"
                  />
                )}
              </div>
              <div className="px-3 py-3 text-[13px]">
                <p>{product.name}</p>
                <p>$ {product.price}</p>
              </div>
            </Link>
            {adminActions?.[product.id]}
          </div>
        ))}
      </section>
    </>
  );
}
