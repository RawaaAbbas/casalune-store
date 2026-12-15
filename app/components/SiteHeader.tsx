import { getSession } from "../lib/session";
import { pool } from "../lib/db";
import { getProducts } from "../lib/products";
import { getMegaMenus } from "../lib/menus"; // NEW
import Header from "./Header";
import WishlistSync from "./WishlistSync";

export default async function SiteHeader() {
  const session = await getSession();
  const products = await getProducts();
  const menus = await getMegaMenus(); // NEW
  let email: string | null = null;

  if (session) {
    try {
      const result = await pool.query("SELECT email FROM users WHERE id = $1", [
        session.userId,
      ]);
      email = result.rows[0]?.email ?? null;
    } catch (error) {
      console.error("Failed to load user:", error);
    }
  }

  return (
    <>
      <Header userEmail={email} products={products} menus={menus} />{" "}
      {/* NEW: menus */}
      <WishlistSync signedIn={session !== null} />
    </>
  );
}
