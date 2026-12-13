"use server";

import { redirect } from "next/navigation";
import { revalidatePath, updateTag } from "next/cache";
import { pool } from "../lib/db";
import { requireAdmin } from "../lib/admin";
import { uploadProductImage } from "../lib/blob"; // NEW

export type ProductFormState = { error?: string };

type Fields = { name: string; price: number; color: string };

function readFields(formData: FormData): Fields | { error: string } {
  const name = String(formData.get("name") ?? "").trim();
  const priceText = String(formData.get("price") ?? "").trim();
  const price = priceText === "" ? NaN : Number(priceText);
  const color = String(formData.get("color") ?? "");

  if (!name || name.length > 100)
    return { error: "Enter a name (max 100 characters)." };
  if (!Number.isFinite(price) || price < 0 || price > 1000000)
    return { error: "Enter a valid price." };
  if (!/^#[0-9a-fA-F]{6}$/.test(color)) return { error: "Pick a valid color." };

  return { name, price, color };
}

function slugify(name: string) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// NEW: returns the chosen image file, or null if none was picked.
function readImage(formData: FormData): File | null {
  const file = formData.get("image");
  return file instanceof File && file.size > 0 ? file : null;
}

export async function createProduct(
  _prev: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  await requireAdmin();

  const fields = readFields(formData);
  if ("error" in fields) return fields;
  const { name, price, color } = fields;

  const id = slugify(name);
  if (!id) return { error: "Use English letters or numbers in the name." };

  // NEW: check for a duplicate BEFORE uploading, so we don't upload for nothing.
  const existing = await pool.query("SELECT 1 FROM products WHERE id = $1", [
    id,
  ]);
  if (existing.rowCount)
    return { error: "A product with this name already exists." };

  // NEW: upload the picture (if any) and keep its link.
  let imageUrl: string | null = null;
  const file = readImage(formData);
  if (file) {
    const uploaded = await uploadProductImage(file, id);
    if ("error" in uploaded) return uploaded;
    imageUrl = uploaded.url;
  }

  const { rowCount } = await pool.query(
    "INSERT INTO products (id, name, price, color, image) VALUES ($1, $2, $3, $4, $5) ON CONFLICT (id) DO NOTHING",
    [id, name, price, color, imageUrl],
  );
  if (rowCount === 0)
    return { error: "A product with this name already exists." };

  updateTag("products");
  redirect("/admin");
}

export async function deleteProduct(formData: FormData) {
  await requireAdmin();

  const id = String(formData.get("id") ?? "");
  if (!id) return;

  await pool.query("DELETE FROM wishlist_items WHERE product_id = $1", [id]);
  await pool.query("DELETE FROM products WHERE id = $1", [id]);

  updateTag("products");
  redirect("/admin");
}

export async function updateProduct(
  _prev: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  await requireAdmin();

  const id = String(formData.get("id") ?? "");
  const fields = readFields(formData);
  if ("error" in fields) return fields;
  const { name, price, color } = fields;

  // NEW: upload a new picture only if the admin chose one.
  let imageUrl: string | null = null;
  const file = readImage(formData);
  if (file) {
    const uploaded = await uploadProductImage(file, slugify(id) || "product");
    if ("error" in uploaded) return uploaded;
    imageUrl = uploaded.url;
  }

  // NEW: COALESCE keeps the old picture when no new one was chosen.
  const { rowCount } = await pool.query(
    "UPDATE products SET name = $2, price = $3, color = $4, image = COALESCE($5, image) WHERE id = $1",
    [id, name, price, color, imageUrl],
  );
  if (rowCount === 0) return { error: "This product no longer exists." };

  updateTag("products");
  revalidatePath("/admin", "layout");
  redirect("/admin");
}
