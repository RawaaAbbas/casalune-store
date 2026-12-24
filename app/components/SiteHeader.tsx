import { getSession } from "../lib/session";
import { pool } from "../lib/db";
import { getProducts } from "../lib/products";
import { getMegaMenus } from "../lib/menus";
import { isAdmin } from "../lib/admin";
import Header from "./Header";
import WishlistSync from "./WishlistSync";
import CartSync from "./CartSync";

export default async function SiteHeader() {
  const session = await getSession();
  const products = await getProducts();
  const menus = await getMegaMenus();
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

  // Only the admin sees the Admin link in the account menu.
  const admin = session ? await isAdmin() : false;

  return (
    <>
      <Header
        userEmail={email}
        products={products}
        menus={menus}
        isAdmin={admin}
      />
      <WishlistSync signedIn={session !== null} />
      <CartSync signedIn={session !== null} />
    </>
  );
}
