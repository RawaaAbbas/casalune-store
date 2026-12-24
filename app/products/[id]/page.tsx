import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import AddToCartButton from "../../components/AddToCartButton";
import AdminProductActions from "../../components/AdminProductActions";
import WishlistButton from "../../components/WishlistButton";
import { getProduct, getProductPlace, getProducts } from "../../lib/products";
import { COLLECTION_SECTIONS } from "../../lib/sections";

export async function generateStaticParams() {
  const products = await getProducts();
  return products.map((p) => ({ id: p.id }));
}

type PageProps = { params: Promise<{ id: string }> };

type Crumb = { label: string; href?: string };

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
  const [product, place] = await Promise.all([
    getProduct(id),
    getProductPlace(id),
  ]);

  if (!product) notFound();

  // The path above the product: Home > section > category > item > product.
  // Each step is a link, so the visitor can go back one level at a time.
  const crumbs: Crumb[] = [{ label: "Home", href: "/" }];
  const section = COLLECTION_SECTIONS.find((s) => s.name === place?.section);
  if (place && section) {
    const base = `/collections/${section.slug}`;
    crumbs.push({ label: section.name, href: base });
    if (place.category) {
      const params = new URLSearchParams({ category: place.category });
      crumbs.push({
        label: place.category,
        href: `${base}?${params.toString()}`,
      });
      if (place.item) {
        const itemParams = new URLSearchParams({
          category: place.category,
          item: place.item,
        });
        crumbs.push({
          label: place.item,
          href: `${base}?${itemParams.toString()}`,
        });
      }
    }
  }
  crumbs.push({ label: product.name });

  return (
    <main className="min-h-screen bg-white text-black">
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap gap-x-2 px-6 py-4 text-[13px] text-black/60"
      >
        {crumbs.map((crumb, index) => (
          <span key={index} className="flex gap-x-2">
            {index > 0 && <span aria-hidden="true">›</span>}
            {crumb.href ? (
              <Link
                href={crumb.href}
                className="underline underline-offset-4 hover:text-black"
              >
                {crumb.label}
              </Link>
            ) : (
              <span aria-current="page" className="text-black">
                {crumb.label}
              </span>
            )}
          </span>
        ))}
      </nav>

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
          <Suspense fallback={null}>
            <AdminProductActions id={product.id} name={product.name} />
          </Suspense>
        </div>
      </div>
    </main>
  );
}
