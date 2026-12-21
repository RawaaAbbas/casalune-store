import { Suspense } from "react";
import Link from "next/link";
import { requireAdmin } from "../../lib/admin";
import { getMenuEntriesForAdmin } from "../../lib/menus";
import { SECTIONS } from "../../lib/sections";
import MenuEditor from "./MenuEditor";

type PageProps = { searchParams: Promise<{ section?: string | string[] }> };

export default function AdminMenusPage({ searchParams }: PageProps) {
  return (
    <div className="mx-auto w-full max-w-7xl px-6 pb-16 pt-6">
      <Link href="/admin" className="text-sm underline underline-offset-4">
        Back to admin
      </Link>
      <h1 className="mt-4 text-2xl">Menu</h1>
      <Suspense fallback={<p className="mt-4">Loading…</p>}>
        <MenusContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function MenusContent({ searchParams }: PageProps) {
  await requireAdmin();

  // Which section to show comes from the address: /admin/menus?section=men
  const { section: sectionParam } = await searchParams;
  const slug = Array.isArray(sectionParam) ? sectionParam[0] : sectionParam;
  const current = SECTIONS.find((s) => s.slug === slug) ?? SECTIONS[0];

  const entries = await getMenuEntriesForAdmin();
  const groups = entries
    .filter((e) => e.section === current.name && e.parentId === null)
    .map((category) => ({
      category,
      items: entries.filter((e) => e.parentId === category.id),
    }));

  return (
    <div className="mt-5">
      <nav
        aria-label="Menu sections"
        className="flex flex-wrap gap-x-6 gap-y-2 border-b border-black pb-3 text-sm"
      >
        {SECTIONS.map((s) => (
          <Link
            key={s.slug}
            href={`/admin/menus?section=${s.slug}`}
            aria-current={s.slug === current.slug ? "page" : undefined}
            className={
              s.slug === current.slug
                ? "underline underline-offset-4"
                : "text-black/50 hover:text-black"
            }
          >
            {s.name}
          </Link>
        ))}
      </nav>

      <div className="mt-6">
        <MenuEditor key={current.slug} section={current.name} groups={groups} />
      </div>
    </div>
  );
}
