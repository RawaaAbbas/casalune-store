import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import AddToCartButton from "../../components/AddToCartButton";
import AdminProductActions from "../../components/AdminProductActions";
import WishlistButton from "../../components/WishlistButton";
import { getProduct, getProducts } from "../../lib/products";

export async function generateStaticParams() {
  const products = await getProducts();
  return products.map((p) => ({ id: p.id }));
}

type PageProps = { params: Promise<{ id: string }> };

// The page itself does not wait for params. Only ProductDetails does,
// inside Suspense, so the page shell can be prerendered.
export default function ProductPage({ params }: PageProps) {
  return (
    <Suspense fallback={<main className="min-h-screen bg-white" />}>
      <ProductDetails params={params} />
    </Suspense>
  );
}

async function ProductDetails({ params }: PageProps) {
  const { id } = await params;
  const product = await getProduct(id);

  if (!product) notFound();

  return (
    <main className="min-h-screen bg-white text-black">
      <div className="grid grid-cols-1 md:grid-cols-2">
        <div>
          <div
            className="relative h-[60vh] md:h-[85vh]"
            style={{ backgroundColor: product.color }}
          >
            {product.image && (
              <Image
                src={product.image}
                alt={product.name}
                fill
                sizes="(min-width: 768px) 50vw, 100vw"
                loading="eager"
                className="object-cover"
              />
            )}
          </div>
          <div
            className="h-[60vh] opacity-60 md:h-[85vh]"
            style={{ backgroundColor: product.color }}
          />
        </div>

        <div className="flex flex-col gap-4 px-6 py-8 text-[13px] md:sticky md:top-10 md:self-start md:px-12 md:pt-24">
          <h1 className="text-2xl">{product.name}</h1>
          <p>$ {product.price}</p>
          <AddToCartButton id={product.id} />
          <WishlistButton id={product.id} />
          <Link href="/" className="underline underline-offset-4">
            Back to New In
          </Link>
          <Suspense fallback={null}>
            <AdminProductActions id={product.id} name={product.name} />
          </Suspense>
        </div>
      </div>
    </main>
  );
}
