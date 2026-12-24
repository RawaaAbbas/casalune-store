import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "../../../lib/admin";
import { getProductForAdmin } from "../../../lib/products";
import { getMenuEntriesForAdmin } from "../../../lib/menus";
import ProductForm from "../../ProductForm";

async function EditContent({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const [product, entries] = await Promise.all([
    getProductForAdmin(id),
    getMenuEntriesForAdmin(),
  ]);
  if (!product) notFound();

  return (
    <>
      <Link href="/admin" className="text-sm underline underline-offset-4">
        Back to products
      </Link>
      <ProductForm product={product} entries={entries} />
    </>
  );
}

export default function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <main className="mx-auto w-full max-w-7xl px-6 pb-16 pt-6">
      <div className="max-w-3xl">
        <Suspense
          fallback={<p className="text-sm text-neutral-500">Loading…</p>}
        >
          <EditContent params={params} />
        </Suspense>
      </div>
    </main>
  );
}
