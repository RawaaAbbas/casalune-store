import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { pool } from "./db";
import type { Category } from "../data/menus";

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

type Row = {
  id: number;
  parent_id: number | null;
  section: string;
  name: string;
  image: string | null;
};

// The header menu, read from the database.
export async function getMegaMenus(): Promise<Record<string, Category[]>> {
  "use cache";
  cacheLife("hours");
  cacheTag("menus");

  const { rows } = await pool.query<Row>(
    "SELECT id, parent_id, section, name, image FROM menu_entries ORDER BY sort_order, id",
  );

  const menus: Record<string, Category[]> = {};

  for (const section of SECTIONS) {
    const categories = rows.filter(
      (row) => row.section === section && row.parent_id === null,
    );

    menus[section] = categories.map((category) => {
      const items = rows.filter((row) => row.parent_id === category.id);
      const result: Category = { name: category.name };

      if (category.image) result.image = category.image;

      if (items.length > 0) {
        const itemImages: Record<string, string> = {};
        for (const item of items) {
          if (item.image) itemImages[item.name] = item.image;
        }
        result.items = items.map((item) => item.name);
        result.itemImages = itemImages;
      }

      return result;
    });
  }

  return menus;
}

export type MenuEntry = {
  id: number;
  parentId: number | null;
  section: string;
  name: string;
  image: string | null;
};

// Every entry, for the admin page. Never cached, so edits show at once.
export async function getMenuEntriesForAdmin(): Promise<MenuEntry[]> {
  const { rows } = await pool.query<Row>(
    "SELECT id, parent_id, section, name, image FROM menu_entries ORDER BY section, sort_order, id",
  );

  return rows.map((row) => ({
    id: row.id,
    parentId: row.parent_id,
    section: row.section,
    name: row.name,
    image: row.image,
  }));
}
