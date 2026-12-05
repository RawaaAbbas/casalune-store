import Header from "./components/Header";
import ProductGrid from "./components/ProductGrid";

export default function Home() {
  return (
    <main className="min-h-screen bg-white text-black">
      {/* <Header /> */}
      <h1 className="px-6 pb-6 pt-10 text-2xl">New In</h1>
      <ProductGrid />
    </main>
  );
}
