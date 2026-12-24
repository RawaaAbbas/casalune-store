import { Suspense } from "react";
import { notFound } from "next/navigation";
import ProductGrid from "../../components/ProductGrid";
import {
  getProductsByCategory,
  getProductsByItem,
  getProductsBySection,
} from "../../lib/products";
import { COLLECTION_SECTIONS, sectionBySlug } from "../../lib/sections";

export function generateStaticParams() {
  return COLLECTION_SECTIONS.map((s) => ({ slug: s.slug }));
}

type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{
    category?: string | string[];
    item?: string | string[];
  }>;
};

function first(value: string | string[] | undefined) {
  const text = Array.isArray(value) ? value[0] : value;
  return text?.trim() || undefined;
}

export default function CollectionPage({ params, searchParams }: PageProps) {
  return (
    <Suspense fallback={<main className="min-h-screen bg-white" />}>
      <Collection params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function Collection({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const query = await searchParams;
  const section = sectionBySlug(slug);

  if (!section) notFound();

  // Optional filters from the menu links: ?category=Accessories&item=Belts
  const category = first(query.category);
  const item = first(query.item);

  const products =
    category && item
      ? await getProductsByItem(section.name, category, item)
      : category
        ? await getProductsByCategory(section.name, category)
        : await getProductsBySection(section.name);

  // The title is the most specific place we are in.
  const title = (category && item ? item : category) ?? section.name;

  return (
    <main className="min-h-screen bg-white text-black">
      <h1 className="px-6 pb-6 pt-12 text-2xl">{title}</h1>

      {products.length === 0 ? (
        <p className="px-6 pb-16 text-[13px] text-black/50">
          No products in {title} yet.
        </p>
      ) : (
        <ProductGrid products={products} />
      )}
    </main>
  );
}
