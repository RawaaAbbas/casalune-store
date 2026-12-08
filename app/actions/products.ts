"use server";

import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { pool } from "../lib/db";
import { requireAdmin } from "../lib/admin";

export type ProductFormState = { error?: string };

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

  const name = String(formData.get("name") ?? "").trim();
  const priceText = String(formData.get("price") ?? "").trim();
  const price = priceText === "" ? NaN : Number(priceText);
  const color = String(formData.get("color") ?? "");

  if (!name || name.length > 100)
    return { error: "Enter a name (max 100 characters)." };
  if (!Number.isFinite(price) || price < 0 || price > 1000000)
    return { error: "Enter a valid price." };
  if (!/^#[0-9a-fA-F]{6}$/.test(color)) return { error: "Pick a valid color." };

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
