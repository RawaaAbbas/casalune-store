"use server";

import { redirect } from "next/navigation";
import { revalidatePath, updateTag } from "next/cache";
import { pool } from "../lib/db";
import { requireAdmin } from "../lib/admin";
import { deleteProductImage, uploadProductImage } from "../lib/blob";
import { COLLECTION_SECTIONS } from "../lib/sections";

export type ProductFormState = { error?: string };

type Placement = { section: string | null; menuEntryId: number | null };

type Fields = {
  name: string;
  price: number;
  color: string;
} & Placement;

// Where the product belongs in the menu: a whole section ("section:Men"),
// or one category or item inside a section ("entry:12"), or nowhere (empty).
async function readPlacement(
  formData: FormData,
): Promise<Placement | { error: string }> {
  // The new form sends "placement"; the old one sent "section".
  // The old name is still understood, so a page opened before an update keeps working.
  const raw = formData.has("placement")
    ? String(formData.get("placement") ?? "")
    : `section:${String(formData.get("section") ?? "")}`;

  if (raw === "" || raw === "section:") {
    return { section: null, menuEntryId: null };
  }

  if (raw.startsWith("section:")) {
    const sectionName = raw.slice("section:".length);
    if (!COLLECTION_SECTIONS.some((s) => s.name === sectionName))
      return { error: "Pick a valid place." };
    return { section: sectionName, menuEntryId: null };
  }

  if (raw.startsWith("entry:")) {
    const entryId = Number(raw.slice("entry:".length));
    if (!Number.isInteger(entryId)) return { error: "Pick a valid place." };

    // The entry must exist, and its section must be one that has a section page.
    const { rows } = await pool.query<{ section: string }>(
      "SELECT section FROM menu_entries WHERE id = $1",
      [entryId],
    );
    const entry = rows[0];
    if (!entry || !COLLECTION_SECTIONS.some((s) => s.name === entry.section))
      return { error: "That menu entry no longer exists." };

    return { section: entry.section, menuEntryId: entryId };
  }

  return { error: "Pick a valid place." };
}

async function readFields(
  formData: FormData,
): Promise<Fields | { error: string }> {
  const name = String(formData.get("name") ?? "").trim();
  const priceText = String(formData.get("price") ?? "").trim();
  const price = priceText === "" ? NaN : Number(priceText);
  const color = String(formData.get("color") ?? "");

  if (!name || name.length > 100)
    return { error: "Enter a name (max 100 characters)." };
  if (!Number.isFinite(price) || price < 0 || price > 1000000)
    return { error: "Enter a valid price." };
  if (!/^#[0-9a-fA-F]{6}$/.test(color)) return { error: "Pick a valid color." };

  const placement = await readPlacement(formData);
  if ("error" in placement) return placement;

  return { name, price, color, ...placement };
}

function slugify(name: string) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// Returns the chosen image file, or null if none was picked.
function readImage(formData: FormData): File | null {
  const file = formData.get("image");
  return file instanceof File && file.size > 0 ? file : null;
}

export async function createProduct(
  _prev: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  await requireAdmin();

  const fields = await readFields(formData);
  if ("error" in fields) return fields;
  const { name, price, color, section, menuEntryId } = fields;

  const id = slugify(name);
  if (!id) return { error: "Use English letters or numbers in the name." };

  // Check for a duplicate BEFORE uploading, so we don't upload for nothing.
  const existing = await pool.query("SELECT 1 FROM products WHERE id = $1", [
    id,
  ]);
  if (existing.rowCount)
    return { error: "A product with this name already exists." };

  // Upload the picture (if any) and keep its link.
  let imageUrl: string | null = null;
  const file = readImage(formData);
  if (file) {
    const uploaded = await uploadProductImage(file, id);
    if ("error" in uploaded) return uploaded;
    imageUrl = uploaded.url;
  }

  const { rowCount } = await pool.query(
    "INSERT INTO products (id, name, price, color, image, section, menu_entry_id) VALUES ($1, $2, $3, $4, $5, $6, $7) ON CONFLICT (id) DO NOTHING",
    [id, name, price, color, imageUrl, section, menuEntryId],
  );
  if (rowCount === 0) {
    await deleteProductImage(imageUrl); // don't leave an unused upload behind
    return { error: "A product with this name already exists." };
  }

  updateTag("products");
  redirect("/admin");
}

export async function deleteProduct(formData: FormData) {
  await requireAdmin();

  const id = String(formData.get("id") ?? "");
  if (!id) return;

  // Remember the picture so we can remove it from the store afterwards.
  const { rows } = await pool.query<{ image: string | null }>(
    "SELECT image FROM products WHERE id = $1",
    [id],
  );
  const oldImage = rows[0]?.image;

  await pool.query("DELETE FROM wishlist_items WHERE product_id = $1", [id]);
  await pool.query("DELETE FROM products WHERE id = $1", [id]);

  await deleteProductImage(oldImage);

  updateTag("products");
  redirect("/admin");
}

export async function updateProduct(
  _prev: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  await requireAdmin();

  const id = String(formData.get("id") ?? "");
  const fields = await readFields(formData);
  if ("error" in fields) return fields;
  const { name, price, color, section, menuEntryId } = fields;

  // Upload a new picture only if the admin chose one.
  let imageUrl: string | null = null;
  let oldImage: string | null = null;
  const file = readImage(formData);
  if (file) {
    const uploaded = await uploadProductImage(file, slugify(id) || "product");
    if ("error" in uploaded) return uploaded;
    imageUrl = uploaded.url;

    // Remember the picture we are replacing.
    const { rows } = await pool.query<{ image: string | null }>(
      "SELECT image FROM products WHERE id = $1",
      [id],
    );
    oldImage = rows[0]?.image ?? null;
  }

  // COALESCE keeps the old picture when no new one was chosen.
  const { rowCount } = await pool.query(
    "UPDATE products SET name = $2, price = $3, color = $4, image = COALESCE($5, image), section = $6, menu_entry_id = $7 WHERE id = $1",
    [id, name, price, color, imageUrl, section, menuEntryId],
  );
  if (rowCount === 0) {
    await deleteProductImage(imageUrl); // product vanished, drop the new upload
    return { error: "This product no longer exists." };
  }

  await deleteProductImage(oldImage); // remove the replaced picture

  updateTag("products");
  revalidatePath("/admin", "layout");
  redirect("/admin");
}
