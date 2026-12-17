import { Suspense } from "react";
import Link from "next/link";
import { requireAdmin } from "../lib/admin";
import { getProducts } from "../lib/products";
import ProductForm from "./ProductForm";
import DeleteButton from "./DeleteButton";

async function AdminContent() {
  await requireAdmin();
  const products = await getProducts();

  return (
    <>
      <h1 className="text-2xl font-light">Products</h1>
      <p className="mt-2 text-sm text-neutral-600">
        {products.length} products in the store.
      </p>

      <ul className="mt-8 divide-y divide-black/10 border-y border-black/10">
        {products.map((product) => (
          <li
            key={product.id}
            className="flex items-center justify-between py-4 text-sm"
          >
            <div className="flex items-center gap-4">
              <div
                className="h-14 w-10"
                style={{ backgroundColor: product.color }}
              />
              <span>{product.name}</span>
            </div>
            <div className="flex items-center gap-6">
              <span>$ {product.price}</span>
              <a
                href={`/admin/products/${product.id}`}
                className="text-neutral-500 underline underline-offset-4 hover:text-black"
              >
                Edit
              </a>
              <DeleteButton id={product.id} name={product.name} />
            </div>
          </li>
        ))}
      </ul>
      <div id="add-product" className="scroll-mt-24">
        <ProductForm />
      </div>
    </>
  );
}

export default function AdminPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-16">
      <nav className="mb-8 flex gap-6 text-sm">
        <span className="border-b border-black pb-1">Products</span>
        <Link
          href="/admin/menus"
          className="pb-1 text-neutral-500 hover:text-black"
        >
          Menu
        </Link>
      </nav>
      <Suspense fallback={<p className="text-sm text-neutral-500">Loading…</p>}>
        <AdminContent />
      </Suspense>
    </main>
  );
}
