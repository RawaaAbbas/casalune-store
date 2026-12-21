"use server";

import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { pool } from "../lib/db";
import { requireAdmin } from "../lib/admin";
import { deleteProductImage, uploadProductImage } from "../lib/blob";
import { SECTIONS } from "../lib/sections";

export type MenuFormState = { error?: string };

function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// The admin page address for one section's tab, so we come back to the same tab after saving.
function menuPage(sectionName: string | null | undefined) {
  const section = SECTIONS.find((s) => s.name === sectionName);
  return section ? `/admin/menus?section=${section.slug}` : "/admin/menus";
}

// Returns the chosen image file, or null if none was picked.
function readImage(formData: FormData): File | null {
  const file = formData.get("image");
  return file instanceof File && file.size > 0 ? file : null;
}

function readName(formData: FormData): string | null {
  const name = String(formData.get("name") ?? "").trim();
  return name && name.length <= 60 ? name : null;
}

export async function createMenuEntry(
  _prev: MenuFormState,
  formData: FormData,
): Promise<MenuFormState> {
  await requireAdmin();

  const section = String(formData.get("section") ?? "");
  if (!SECTIONS.some((s) => s.name === section)) {
    return { error: "Unknown section." };
  }

  const name = readName(formData);
  if (!name) return { error: "Enter a name (max 60 characters)." };

  // An empty parent means a top-level category; otherwise it is an item inside one.
  const parentText = String(formData.get("parentId") ?? "");
  const parentId = parentText === "" ? null : Number(parentText);
  if (parentId !== null) {
    if (!Number.isInteger(parentId)) return { error: "Invalid category." };
    const parent = await pool.query(
      "SELECT 1 FROM menu_entries WHERE id = $1 AND section = $2 AND parent_id IS NULL",
      [parentId, section],
    );
    if (!parent.rowCount) return { error: "That category was not found." };
  }

  let imageUrl: string | null = null;
  const file = readImage(formData);
  if (file) {
    const uploaded = await uploadProductImage(
      file,
      `menu-${slugify(name) || "item"}`,
    );
    if ("error" in uploaded) return uploaded;
    imageUrl = uploaded.url;
  }

  // The new entry goes to the end of its list.
  await pool.query(
    `INSERT INTO menu_entries (section, parent_id, name, image, sort_order)
     VALUES ($1, $2, $3, $4, COALESCE(
       (SELECT MAX(sort_order) FROM menu_entries
         WHERE section = $1 AND parent_id IS NOT DISTINCT FROM $2), 0) + 1)`,
    [section, parentId, name, imageUrl],
  );

  updateTag("menus");
  redirect(menuPage(section));
}

export async function updateMenuEntry(
  _prev: MenuFormState,
  formData: FormData,
): Promise<MenuFormState> {
  await requireAdmin();

  const id = Number(formData.get("id"));
  if (!Number.isInteger(id)) return { error: "Invalid entry." };

  const name = readName(formData);
  if (!name) return { error: "Enter a name (max 60 characters)." };

  const current = await pool.query<{ image: string | null; section: string }>(
    "SELECT image, section FROM menu_entries WHERE id = $1",
    [id],
  );
  if (!current.rowCount) return { error: "This entry no longer exists." };
  const oldImage = current.rows[0].image;
  const section = current.rows[0].section;

  // Keep the old picture, unless a new one was chosen or "remove" was ticked.
  let nextImage = oldImage;
  const file = readImage(formData);
  if (file) {
    const uploaded = await uploadProductImage(
      file,
      `menu-${slugify(name) || "item"}`,
    );
    if ("error" in uploaded) return uploaded;
    nextImage = uploaded.url;
  } else if (formData.get("removeImage") === "on") {
    nextImage = null;
  }

  await pool.query(
    "UPDATE menu_entries SET name = $2, image = $3 WHERE id = $1",
    [id, name, nextImage],
  );

  // Clean up the old picture from the store if it was replaced or removed.
  if (nextImage !== oldImage) await deleteProductImage(oldImage);

  updateTag("menus");
  redirect(menuPage(section));
}

export async function deleteMenuEntry(formData: FormData) {
  await requireAdmin();

  const id = Number(formData.get("id"));
  if (!Number.isInteger(id)) return;

  // The entry and, if it is a category, the items inside it.
  const { rows } = await pool.query<{ image: string | null; section: string }>(
    "SELECT image, section FROM menu_entries WHERE id = $1 OR parent_id = $1",
    [id],
  );

  // The entry and its items share one section: remember it before deleting.
  const section = rows[0]?.section;

  // Items inside a category are deleted automatically with it.
  await pool.query("DELETE FROM menu_entries WHERE id = $1", [id]);

  for (const row of rows) await deleteProductImage(row.image);

  updateTag("menus");
  redirect(menuPage(section));
}
