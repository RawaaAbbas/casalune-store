"use client";

import { useState } from "react";
import type { Category } from "../data/menus";
import Image from "next/image";

export default function MegaMenu({ categories }: { categories: Category[] }) {
  const [expanded, setExpanded] = useState<string | null>(null);

  const [hovered, setHovered] = useState<string | null>(null);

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
                    {category.items.map((item) => (
                      <li key={item}>
                        <a
                          href="#"
                          onMouseEnter={() => setHovered(item)}
                          onFocus={() => setHovered(item)}
                        >
                          {item}
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </>
            ) : (
              <a
                href="#"
                onMouseEnter={() => setHovered(category.name)}
                onFocus={() => setHovered(category.name)}
              >
                {category.name}
              </a>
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
