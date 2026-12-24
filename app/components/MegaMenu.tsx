"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import type { Category } from "../data/menus";
import { sectionHref } from "../lib/sections";

// The page a menu link opens: the section page, narrowed to a category or an item.
// New In has no section page (it is the home page), so it stays as it is.
function linkTo(base: string, category?: string, item?: string) {
  if (base === "/" || !category) return base;
  const params = new URLSearchParams({ category });
  if (item) params.set("item", item);
  return `${base}?${params.toString()}`;
}

// section: the name of the menu section this menu belongs to (for example "Bags").
// onNavigate: called when a link is clicked, so the header can close the menu.
export default function MegaMenu({
  categories,
  section,
  onNavigate,
}: {
  categories: Category[];
  section: string;
  onNavigate: () => void;
}) {
  const [expanded, setExpanded] = useState<string | null>(null);

  const [hovered, setHovered] = useState<string | null>(null);

  const href = sectionHref(section);

  const imageByName: Record<string, string> = {};
  for (const category of categories) {
    if (category.image) imageByName[category.name] = category.image;
    Object.assign(imageByName, category.itemImages);
  }
  const shownImage = (hovered && imageByName[hovered]) || categories[0]?.image;

  return (
    <div className="grid grid-cols-1 gap-8 text-[13px] md:grid-cols-[1fr_2fr]">
      <ul className="space-y-3">
        {categories.map((category) => (
          <li key={category.name}>
            {category.items ? (
              <>
                <button
                  onClick={() =>
                    setExpanded(
                      expanded === category.name ? null : category.name,
                    )
                  }
                  aria-expanded={expanded === category.name}
                  onMouseEnter={() => setHovered(category.name)}
                  onFocus={() => setHovered(category.name)}
                  className="flex w-full cursor-pointer items-center justify-between"
                >
                  <span>{category.name}</span>
                  <span>{expanded === category.name ? "-" : "+"}</span>
                </button>

                {expanded === category.name && (
                  <ul className="mt-2 space-y-2 pl-4 text-black/60">
                    {href !== "/" && (
                      <li>
                        <Link
                          href={linkTo(href, category.name)}
                          onClick={onNavigate}
                          onMouseEnter={() => setHovered(category.name)}
                          onFocus={() => setHovered(category.name)}
                        >
                          View all
                        </Link>
                      </li>
                    )}
                    {category.items.map((item) => (
                      <li key={item}>
                        <Link
                          href={linkTo(href, category.name, item)}
                          onClick={onNavigate}
                          onMouseEnter={() => setHovered(item)}
                          onFocus={() => setHovered(item)}
                        >
                          {item}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </>
            ) : (
              <Link
                href={linkTo(href, category.name)}
                onClick={onNavigate}
                onMouseEnter={() => setHovered(category.name)}
                onFocus={() => setHovered(category.name)}
              >
                {category.name}
              </Link>
            )}
          </li>
        ))}
      </ul>

      {shownImage ? (
        <div className="relative hidden h-[70vh] md:block">
          <Image
            src={shownImage}
            alt=""
            fill
            sizes="60vw"
            className="object-cover"
          />
        </div>
      ) : (
        <div className="hidden grid-cols-2 gap-4 md:grid">
          <div className="h-[55vh] bg-[#e9e4dc]" />
          <div className="h-[55vh] bg-[#d9d4cc]" />
        </div>
      )}
    </div>
  );
}
