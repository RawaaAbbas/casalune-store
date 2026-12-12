import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { pool } from "./db";

export type Product = {
  id: string;
  name: string;
  price: number;
  color: string;
  image?: string;
};

type Row = {
  id: string;
  name: string;
  price: number;
  color: string;
  image: string | null;
};

function toProduct(row: Row): Product {
  return {
    id: row.id,
    name: row.name,
    price: row.price,
    color: row.color,
    image: row.image ?? undefined,
  };
}

export async function getProducts(): Promise<Product[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("products");

  const { rows } = await pool.query<Row>(
    "SELECT id, name, price::float8 AS price, color, image FROM products ORDER BY sort_order",
  );
  return rows.map(toProduct);
}

export async function getProduct(id: string): Promise<Product | undefined> {
  "use cache";
  cacheLife("hours");
  cacheTag("products");

  const { rows } = await pool.query<Row>(
    "SELECT id, name, price::float8 AS price, color, image FROM products WHERE id = $1",
    [id],
  );
  return rows[0] ? toProduct(rows[0]) : undefined;
}

export async function getProductForAdmin(
  id: string,
): Promise<Product | undefined> {
  const { rows } = await pool.query<Row>(
    "SELECT id, name, price::float8 AS price, color, image FROM products WHERE id = $1",
    [id],
  );
  return rows[0] ? toProduct(rows[0]) : undefined;
}
