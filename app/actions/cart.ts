"use server";

import { pool } from "../lib/db";
import { getSession } from "../lib/session";
import { getProducts } from "../lib/products";

// The most units of one product a cart can hold.
const MAX_QTY = 99;

async function getValidIds() {
  const products = await getProducts();
  return new Set(products.map((p) => p.id));
}

// Called when the visitor is signed in. The first time on a device, localIds
// is the cart they built before signing in, and it is merged into the account
// cart. After that localIds is empty and the account cart is returned as it is.
export async function syncCart(localIds: string[]): Promise<string[] | null> {
  const session = await getSession();
  if (!session) return null;

  const validIds = await getValidIds();

  // Count how many units of each product the visitor holds locally.
  const counts = new Map<string, number>();
  for (const id of localIds.slice(0, 500)) {
    if (typeof id !== "string" || !validIds.has(id)) continue;
    counts.set(id, Math.min((counts.get(id) ?? 0) + 1, MAX_QTY));
  }

  try {
    if (counts.size > 0) {
      await pool.query(
        `INSERT INTO cart_items (user_id, product_id, qty)
         SELECT $1::int, t.product_id, t.qty
           FROM unnest($2::text[], $3::int[]) AS t(product_id, qty)
         ON CONFLICT (user_id, product_id)
         DO UPDATE SET qty = GREATEST(cart_items.qty, EXCLUDED.qty),
                       updated_at = now()`,
        [session.userId, [...counts.keys()], [...counts.values()]],
      );
    }

    const result = await pool.query(
      "SELECT product_id, qty FROM cart_items WHERE user_id = $1 ORDER BY product_id",
      [session.userId],
    );
    // The cart is a list of product ids, one entry per unit.
    return result.rows
      .filter((row) => validIds.has(row.product_id))
      .flatMap((row) => Array<string>(row.qty).fill(row.product_id));
  } catch (error) {
    console.error("Failed to sync cart:", error);
    return null;
  }
}

export async function addCartItem(productId: string): Promise<void> {
  const session = await getSession();
  if (!session) return;
  const validIds = await getValidIds();
  if (!validIds.has(productId)) return;

  try {
    await pool.query(
      `INSERT INTO cart_items (user_id, product_id, qty)
       VALUES ($1, $2, 1)
       ON CONFLICT (user_id, product_id)
       DO UPDATE SET qty = LEAST(cart_items.qty + 1, $3::int),
                     updated_at = now()`,
      [session.userId, productId, MAX_QTY],
    );
  } catch (error) {
    console.error("Failed to add cart item:", error);
  }
}

export async function removeCartItem(productId: string): Promise<void> {
  const session = await getSession();
  if (!session) return;

  try {
    // The table only allows quantities above zero, so the last unit deletes the row.
    const deleted = await pool.query(
      "DELETE FROM cart_items WHERE user_id = $1 AND product_id = $2 AND qty <= 1",
      [session.userId, productId],
    );
    if (deleted.rowCount === 0) {
      await pool.query(
        "UPDATE cart_items SET qty = qty - 1, updated_at = now() WHERE user_id = $1 AND product_id = $2 AND qty > 1",
        [session.userId, productId],
      );
    }
  } catch (error) {
    console.error("Failed to remove cart item:", error);
  }
}
