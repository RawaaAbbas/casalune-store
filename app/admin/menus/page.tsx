import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { requireAdmin } from "../../lib/admin";
import { getMenuEntriesForAdmin, type MenuEntry } from "../../lib/menus";
import MenuEntryForm from "./MenuEntryForm";
import DeleteMenuButton from "./DeleteMenuButton";

// The sections of the header menu, in the same order as the header.
const SECTIONS = [
  "The Luna Bag",
  "New In",
  "Bags",
  "Women",
  "Men",
  "Gifts",
  "Explore",
];

export default function AdminMenusPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <Link href="/admin" className="text-sm underline underline-offset-4">
        Back to admin
      </Link>
      <h1 className="mt-6 text-2xl">Menu</h1>
      <Suspense fallback={<p className="mt-6">Loading…</p>}>
        <MenusContent />
      </Suspense>
    </div>
  );
}

async function MenusContent() {
  await requireAdmin();
  const entries = await getMenuEntriesForAdmin();

  return (
    <div className="mt-8 space-y-14">
      {SECTIONS.map((section) => {
        const categories = entries.filter(
          (e) => e.section === section && e.parentId === null,
        );

        return (
          <section key={section}>
            <h2 className="border-b border-black pb-2 text-lg">{section}</h2>

            {categories.length === 0 && (
              <p className="mt-4 text-sm text-neutral-600">
                No categories yet. Add the first one below.
              </p>
            )}

            <div className="divide-y divide-black/10">
              {categories.map((category) => {
                const items = entries.filter((e) => e.parentId === category.id);

                return (
                  <div key={category.id}>
                    <EntryRow entry={category} hasItems={items.length > 0} />

                    {items.length > 0 && (
                      <div className="mb-2 ml-8 border-l border-black/10 pl-4">
                        {items.map((item) => (
                          <EntryRow key={item.id} entry={item} />
                        ))}
                      </div>
                    )}

                    <details className="mb-4 ml-8">
                      <summary className="cursor-pointer text-sm underline underline-offset-4">
                        Add item to {category.name}
                      </summary>
                      <MenuEntryForm section={section} parentId={category.id} />
                    </details>
                  </div>
                );
              })}
            </div>

            <details className="mt-6">
              <summary className="cursor-pointer text-sm underline underline-offset-4">
                Add category
              </summary>
              <MenuEntryForm section={section} />
            </details>
          </section>
        );
      })}
    </div>
  );
}

function EntryRow({
  entry,
  hasItems,
}: {
  entry: MenuEntry;
  hasItems?: boolean;
}) {
  return (
    <div className="py-3">
      <div className="flex items-center gap-4">
        {entry.image ? (
          <Image
            src={entry.image}
            alt={entry.name}
            width={48}
            height={60}
            className="h-[60px] w-12 object-cover"
          />
        ) : (
          <div className="h-[60px] w-12 bg-neutral-200" />
        )}
        <span className="flex-1">{entry.name}</span>
        <DeleteMenuButton id={entry.id} name={entry.name} hasItems={hasItems} />
      </div>
      <details className="mt-2">
        <summary className="cursor-pointer text-sm underline underline-offset-4">
          Edit
        </summary>
        <MenuEntryForm entry={entry} />
      </details>
    </div>
  );
}
