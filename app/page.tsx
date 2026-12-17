import { Suspense } from "react";
import AdminAddProduct from "./components/AdminAddProduct";
import AdminProductActions from "./components/AdminProductActions";
import ProductGrid from "./components/ProductGrid";
import { getProducts } from "./lib/products";

export default async function Home() {
  const products = await getProducts();

  // Edit and Delete buttons for each product, shown under its card.
  // They render only for the admin, everyone else sees nothing.
  const adminActions = Object.fromEntries(
    products.map((product) => [
      product.id,
      <Suspense key={product.id} fallback={null}>
        <AdminProductActions
          id={product.id}
          name={product.name}
          className="mx-3 mb-3 flex items-center gap-6 border-t border-black/10 pt-3 text-[13px]"
        />
      </Suspense>,
    ]),
  );

  return (
    <main className="min-h-screen bg-white text-black">
      <h1 className="px-6 pb-6 pt-10 text-2xl">New In</h1>
      <Suspense fallback={null}>
        <AdminAddProduct />
      </Suspense>
      <ProductGrid products={products} adminActions={adminActions} />
    </main>
  );
}
