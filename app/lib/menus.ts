import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { pool } from "./db";
import { megaMenus, type Category } from "../data/menus";

type Row = {
  id: number;
  parent_id: number | null;
  section: string;
  name: string;
  image: string | null;
};

export async function getMegaMenus(): Promise<Record<string, Category[]>> {
  "use cache";
  cacheLife("hours");
  cacheTag("menus");

  const { rows } = await pool.query<Row>(
    "SELECT id, parent_id, section, name, image FROM menu_entries ORDER BY sort_order, id",
  );

  // Group the database rows by section.
  const bySection = new Map<string, Row[]>();
  for (const row of rows) {
    const list = bySection.get(row.section) ?? [];
    list.push(row);
    bySection.set(row.section, list);
  }

  // Start from the old file-based menus; any section found in the database replaces its file version.
  const result: Record<string, Category[]> = { ...megaMenus };

  for (const [section, entries] of bySection) {
    const top = entries.filter((e) => e.parent_id === null);

    result[section] = top.map((entry) => {
      const children = entries.filter((c) => c.parent_id === entry.id);
      const category: Category = { name: entry.name };

      if (entry.image) category.image = entry.image;

      if (children.length > 0) {
        category.items = children.map((c) => c.name);
        category.itemImages = Object.fromEntries(
          children.flatMap((c) => (c.image ? [[c.name, c.image]] : [])),
        );
      }

      return category;
    });
  }

  return result;
}

export type MenuEntry = {
  id: number;
  parentId: number | null;
  section: string;
  name: string;
  image: string | null;
};

// For the admin page: always fresh from the database, never cached.
export async function getMenuEntriesForAdmin(): Promise<MenuEntry[]> {
  const { rows } = await pool.query<Row>(
    "SELECT id, parent_id, section, name, image FROM menu_entries ORDER BY section, sort_order, id",
  );
  return rows.map((r) => ({
    id: r.id,
    parentId: r.parent_id,
    section: r.section,
    name: r.name,
    image: r.image,
  }));
}
