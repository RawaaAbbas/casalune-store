import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { pool } from "./db";

export type Product = {
  id: string;
  name: string;
  price: number;
  color: string;
  image?: string;
  section?: string;
  menuEntryId?: number;
};

type Row = {
  id: string;
  name: string;
  price: number;
  color: string;
  image: string | null;
  section: string | null;
  menu_entry_id?: number | null;
};

function toProduct(row: Row): Product {
  return {
    id: row.id,
    name: row.name,
    price: row.price,
    color: row.color,
    image: row.image ?? undefined,
    section: row.section ?? undefined,
    menuEntryId: row.menu_entry_id ?? undefined,
  };
}

export async function getProducts(): Promise<Product[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("products");

  const { rows } = await pool.query<Row>(
    "SELECT id, name, price::float8 AS price, color, image, section FROM products ORDER BY sort_order",
  );
  return rows.map(toProduct);
}

// Products of one menu section, for the section pages (for example "Bags").
export async function getProductsBySection(
  section: string,
): Promise<Product[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("products");

  const { rows } = await pool.query<Row>(
    "SELECT id, name, price::float8 AS price, color, image, section FROM products WHERE section = $1 ORDER BY sort_order",
    [section],
  );
  return rows.map(toProduct);
}

// Products placed in one menu category (for example Men > Accessories),
// including the products placed in the items inside that category.
export async function getProductsByCategory(
  section: string,
  category: string,
): Promise<Product[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("products", "menus");

  const { rows } = await pool.query<Row>(
    `SELECT p.id, p.name, p.price::float8 AS price, p.color, p.image, p.section
       FROM products p
      WHERE p.section = $1
        AND p.menu_entry_id IN (
          SELECT e.id FROM menu_entries e
           WHERE e.section = $1
             AND (
               (e.parent_id IS NULL AND e.name = $2)
               OR e.parent_id IN (
                 SELECT c.id FROM menu_entries c
                  WHERE c.section = $1 AND c.parent_id IS NULL AND c.name = $2
               )
             )
        )
      ORDER BY p.sort_order`,
    [section, category],
  );
  return rows.map(toProduct);
}

// Products placed in one menu item (for example Men > Accessories > Belts).
export async function getProductsByItem(
  section: string,
  category: string,
  item: string,
): Promise<Product[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("products", "menus");

  const { rows } = await pool.query<Row>(
    `SELECT p.id, p.name, p.price::float8 AS price, p.color, p.image, p.section
       FROM products p
      WHERE p.section = $1
        AND p.menu_entry_id IN (
          SELECT i.id FROM menu_entries i
            JOIN menu_entries c ON c.id = i.parent_id
           WHERE i.section = $1 AND c.name = $2 AND i.name = $3
        )
      ORDER BY p.sort_order`,
    [section, category, item],
  );
  return rows.map(toProduct);
}

export async function getProduct(id: string): Promise<Product | undefined> {
  "use cache";
  cacheLife("hours");
  cacheTag("products");

  const { rows } = await pool.query<Row>(
    "SELECT id, name, price::float8 AS price, color, image, section FROM products WHERE id = $1",
    [id],
  );
  return rows[0] ? toProduct(rows[0]) : undefined;
}

export async function getProductForAdmin(
  id: string,
): Promise<Product | undefined> {
  const { rows } = await pool.query<Row>(
    "SELECT id, name, price::float8 AS price, color, image, section, menu_entry_id FROM products WHERE id = $1",
    [id],
  );
  return rows[0] ? toProduct(rows[0]) : undefined;
}

export type ProductPlace = {
  section: string;
  category?: string;
  item?: string;
};

// Where a product belongs in the menu, for the path above the product
// (Men > Accessories > Belts). Undefined if it has no place yet.
export async function getProductPlace(
  id: string,
): Promise<ProductPlace | undefined> {
  "use cache";
  cacheLife("hours");
  cacheTag("products", "menus");

  const { rows } = await pool.query<{
    section: string | null;
    entry_name: string | null;
    parent_name: string | null;
  }>(
    `SELECT p.section, e.name AS entry_name, parent.name AS parent_name
       FROM products p
       LEFT JOIN menu_entries e ON e.id = p.menu_entry_id
       LEFT JOIN menu_entries parent ON parent.id = e.parent_id
      WHERE p.id = $1`,
    [id],
  );
  const row = rows[0];
  if (!row?.section) return undefined;

  // An item has a parent (its category). A category has none.
  if (row.entry_name && row.parent_name) {
    return {
      section: row.section,
      category: row.parent_name,
      item: row.entry_name,
    };
  }
  if (row.entry_name) {
    return { section: row.section, category: row.entry_name };
  }
  return { section: row.section };
}
