import "server-only";
import { notFound, redirect } from "next/navigation";
import { pool } from "./db";
import { getSession } from "./session";

export async function requireAdmin() {
  const session = await getSession();
  if (!session) redirect("/login");

  const { rows } = await pool.query<{ role: string }>(
    "SELECT role FROM users WHERE id = $1",
    [session.userId],
  );

  if (rows[0]?.role !== "admin") notFound();

  return session.userId;
}
