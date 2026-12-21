"use client";

import { useState } from "react";
import Image from "next/image";
import type { MenuEntry } from "../../lib/menus";
import MenuEntryForm from "./MenuEntryForm";
import DeleteMenuButton from "./DeleteMenuButton";

export type CategoryGroup = { category: MenuEntry; items: MenuEntry[] };

type Panel =
  | { type: "edit"; id: number }
  | { type: "addItem"; parentId: number }
  | { type: "addCategory" }
  | null;

// Looks like the real header menu: names on the left, a big picture on the right.
// Each name has Edit and Delete next to it.
export default function MenuEditor({
  section,
  groups,
}: {
  section: string;
  groups: CategoryGroup[];
}) {
  const [expanded, setExpanded] = useState<number | null>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const [panel, setPanel] = useState<Panel>(null);

  const imageById = new Map<number, string>();
  for (const { category, items } of groups) {
    if (category.image) imageById.set(category.id, category.image);
    for (const item of items) {
      if (item.image) imageById.set(item.id, item.image);
    }
  }
  const shownImage =
    (hovered !== null && imageById.get(hovered)) ||
    groups[0]?.category.image ||
    null;

  // Opens a form, or closes it if the same one is already open.
  function togglePanel(next: Exclude<Panel, null>) {
    setPanel((current) =>
      JSON.stringify(current) === JSON.stringify(next) ? null : next,
    );
  }

  function actions(entry: MenuEntry, hasItems?: boolean) {
    return (
      <>
        <button
          type="button"
          onClick={() => togglePanel({ type: "edit", id: entry.id })}
          className="cursor-pointer text-xs underline underline-offset-4"
        >
          Edit
        </button>
        <DeleteMenuButton id={entry.id} name={entry.name} hasItems={hasItems} />
      </>
    );
  }

  return (
    <div className="grid gap-8 text-[13px] md:grid-cols-2">
      <div>
        {groups.length === 0 && (
          <p className="text-neutral-600">
            No categories in {section} yet. Add the first one below.
          </p>
        )}

        <ul className="space-y-3">
          {groups.map(({ category, items }) => {
            const isOpen = expanded === category.id;

            return (
              <li key={category.id}>
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setExpanded(isOpen ? null : category.id)}
                    onMouseEnter={() => setHovered(category.id)}
                    onFocus={() => setHovered(category.id)}
                    className="flex flex-1 cursor-pointer items-center justify-between text-left"
                  >
                    <span>{category.name}</span>
                    <span>{isOpen ? "-" : "+"}</span>
                  </button>
                  {actions(category, items.length > 0)}
                </div>

                {panel?.type === "edit" && panel.id === category.id && (
                  <MenuEntryForm entry={category} />
                )}

                {isOpen && (
                  <ul className="mt-2 space-y-2 pl-4 text-black/60">
                    {items.map((item) => (
                      <li key={item.id}>
                        <div className="flex items-center gap-4">
                          <span
                            className="flex-1"
                            onMouseEnter={() => setHovered(item.id)}
                          >
                            {item.name}
                          </span>
                          {actions(item)}
                        </div>
                        {panel?.type === "edit" && panel.id === item.id && (
                          <MenuEntryForm entry={item} />
                        )}
                      </li>
                    ))}

                    <li>
                      <button
                        type="button"
                        onClick={() =>
                          togglePanel({
                            type: "addItem",
                            parentId: category.id,
                          })
                        }
                        className="cursor-pointer text-xs underline underline-offset-4"
                      >
                        Add item to {category.name}
                      </button>
                      {panel?.type === "addItem" &&
                        panel.parentId === category.id && (
                          <MenuEntryForm
                            section={section}
                            parentId={category.id}
                          />
                        )}
                    </li>
                  </ul>
                )}
              </li>
            );
          })}
        </ul>

        <div className="mt-6">
          <button
            type="button"
            onClick={() => togglePanel({ type: "addCategory" })}
            className="cursor-pointer text-xs underline underline-offset-4"
          >
            Add category
          </button>
          {panel?.type === "addCategory" && <MenuEntryForm section={section} />}
        </div>
      </div>

      <div className="relative hidden h-[60vh] bg-neutral-100 md:sticky md:top-6 md:block md:self-start">
        {shownImage ? (
          <Image
            src={shownImage}
            alt=""
            fill
            sizes="50vw"
            className="object-cover"
          />
        ) : (
          <p className="p-4 text-neutral-500">No picture</p>
        )}
      </div>
    </div>
  );
}
