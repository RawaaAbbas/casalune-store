import Header from "./components/Header";
import ProductGrid from "./components/ProductGrid";
import { getProducts } from "./lib/products";

export default async function Home() {
  const products = await getProducts();
  return (
    <main className="min-h-screen bg-white text-black">
      {/* <Header /> */}
      <h1 className="px-6 pb-6 pt-10 text-2xl">New In</h1>
      <ProductGrid products={products} />
    </main>
  );
}
