import { Suspense } from "react";
import { notFound } from "next/navigation";
import ProductGrid from "../../components/ProductGrid";
import { getProductsBySection } from "../../lib/products";
import { COLLECTION_SECTIONS, sectionBySlug } from "../../lib/sections";

export function generateStaticParams() {
  return COLLECTION_SECTIONS.map((s) => ({ slug: s.slug }));
}

type PageProps = { params: Promise<{ slug: string }> };

export default function CollectionPage({ params }: PageProps) {
  return (
    <Suspense fallback={<main className="min-h-screen bg-white" />}>
      <Collection params={params} />
    </Suspense>
  );
}

async function Collection({ params }: PageProps) {
  const { slug } = await params;
  const section = sectionBySlug(slug);

  if (!section) notFound();

  const products = await getProductsBySection(section.name);

  return (
    <main className="min-h-screen bg-white text-black">
      <h1 className="px-6 pb-6 pt-12 text-2xl">{section.name}</h1>

      {products.length === 0 ? (
        <p className="px-6 pb-16 text-[13px] text-black/50">
          No products in {section.name} yet.
        </p>
      ) : (
        <ProductGrid products={products} />
      )}
    </main>
  );
}
