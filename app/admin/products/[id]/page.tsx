import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "../../../lib/admin";
import { getProductForAdmin } from "../../../lib/products";
import ProductForm from "../../ProductForm";

async function EditContent({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const product = await getProductForAdmin(id);
  if (!product) notFound();

  return (
    <>
      <Link href="/admin" className="text-sm underline underline-offset-4">
        Back to products
      </Link>
      <ProductForm product={product} />
    </>
  );
}

export default function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-16">
      <Suspense fallback={<p className="text-sm text-neutral-500">Loading…</p>}>
        <EditContent params={params} />
      </Suspense>
    </main>
  );
}
