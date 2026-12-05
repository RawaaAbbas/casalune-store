import type { Category } from "./types";

export const lunaBagMenu: Category[] = [
  { name: "All Luna bags", image: "/menu/luna-bag/all.jpeg" },
  { name: "The Luna Mini", image: "/menu/luna-bag/mini.jpeg" },
  { name: "The Luna Tote", image: "/menu/luna-bag/tote.jpeg" },
  { name: "The Luna Clutch", image: "/menu/luna-bag/clutch.jpeg" },
  {
    name: "Materials",
    items: ["Leather", "Straw", "Suede"],
    image: "/menu/luna-bag/materials.jpeg",
    itemImages: {
      Leather: "/menu/luna-bag/leather.jpeg",
      Straw: "/menu/luna-bag/straw.jpeg",
      Suede: "/menu/luna-bag/suede.jpeg",
    },
  },
];
