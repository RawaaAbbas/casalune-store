"use server";

import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { pool } from "../lib/db";
import { requireAdmin } from "../lib/admin";
import { megaMenus } from "../data/menus";

// Copies one section of the old file-based menu into the database,
// so it can be edited from the admin page.
export async function importMenuSection(formData: FormData) {
  await requireAdmin();

  const section = String(formData.get("section") ?? "");
  const categories = megaMenus[section];
  if (!Array.isArray(categories)) return;

  // Never import twice: a section already in the database is left alone.
  const existing = await pool.query(
    "SELECT 1 FROM menu_entries WHERE section = $1 LIMIT 1",
    [section],
  );
  if (existing.rowCount) redirect("/admin/menus");

  try {
    let order = 0;
    for (const category of categories) {
      order += 1;
      const inserted = await pool.query<{ id: number }>(
        `INSERT INTO menu_entries (section, parent_id, name, image, sort_order)
         VALUES ($1, NULL, $2, $3, $4) RETURNING id`,
        [section, category.name, category.image ?? null, order],
      );
      const parentId = inserted.rows[0].id;

      let itemOrder = 0;
      for (const item of category.items ?? []) {
        itemOrder += 1;
        await pool.query(
          `INSERT INTO menu_entries (section, parent_id, name, image, sort_order)
           VALUES ($1, $2, $3, $4, $5)`,
          [
            section,
            parentId,
            item,
            category.itemImages?.[item] ?? null,
            itemOrder,
          ],
        );
      }
    }
  } catch (error) {
    // Something failed half-way: remove what was added, so we can try again.
    await pool.query("DELETE FROM menu_entries WHERE section = $1", [section]);
    throw error;
  }

  updateTag("menus");
  redirect("/admin/menus");
}
