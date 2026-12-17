import "server-only";
import { cache } from "react";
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

// Same check as requireAdmin, but answers yes or no instead of redirecting.
// Used to show admin-only buttons on pages that everyone can open.
// "cache" makes it run once per page load, even if many cards ask.
export const isAdmin = cache(async (): Promise<boolean> => {
  const session = await getSession();
  if (!session) return false;

  const { rows } = await pool.query<{ role: string }>(
    "SELECT role FROM users WHERE id = $1",
    [session.userId],
  );

  return rows[0]?.role === "admin";
});
