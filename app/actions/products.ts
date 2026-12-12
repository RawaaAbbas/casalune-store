"use server";

import { redirect } from "next/navigation";
import { revalidatePath, updateTag } from "next/cache";
import { pool } from "../lib/db";
import { requireAdmin } from "../lib/admin";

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

  const { rowCount } = await pool.query(
    "INSERT INTO products (id, name, price, color) VALUES ($1, $2, $3, $4) ON CONFLICT (id) DO NOTHING",
    [id, name, price, color],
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

  const { rowCount } = await pool.query(
    "UPDATE products SET name = $2, price = $3, color = $4 WHERE id = $1",
    [id, name, price, color],
  );
  if (rowCount === 0) return { error: "This product no longer exists." };

  updateTag("products");
  revalidatePath("/admin", "layout");
  redirect("/admin");
}
