"use server";

import { pool } from "../lib/db";
import { getSession } from "../lib/session";
import { getProducts } from "../lib/products";
async function getValidIds() {
  const products = await getProducts();
  return new Set(products.map((p) => p.id));
}

export async function syncWishlist(
  localIds: string[],
): Promise<string[] | null> {
  const session = await getSession();
  if (!session) return null;

  const validIds = await getValidIds();
  const ids = localIds.filter((id) => validIds.has(id));

  try {
    if (ids.length > 0) {
      await pool.query(
        `INSERT INTO wishlist_items (user_id, product_id)
         SELECT $1::int, unnest($2::text[])
         ON CONFLICT DO NOTHING`,
        [session.userId, ids],
      );
    }
    const result = await pool.query(
      "SELECT product_id FROM wishlist_items WHERE user_id = $1 ORDER BY created_at",
      [session.userId],
    );
    return result.rows.map((row) => row.product_id as string);
  } catch (error) {
    console.error("Failed to sync wishlist:", error);
    return null;
  }
}

export async function setWishlistItem(
  productId: string,
  saved: boolean,
): Promise<void> {
  const session = await getSession();
  if (!session) return;
  const validIds = await getValidIds();
  if (!validIds.has(productId)) return;

  try {
    if (saved) {
      await pool.query(
        "INSERT INTO wishlist_items (user_id, product_id) VALUES ($1, $2) ON CONFLICT DO NOTHING",
        [session.userId, productId],
      );
    } else {
      await pool.query(
        "DELETE FROM wishlist_items WHERE user_id = $1 AND product_id = $2",
        [session.userId, productId],
      );
    }
  } catch (error) {
    console.error("Failed to save wishlist item:", error);
  }
}
