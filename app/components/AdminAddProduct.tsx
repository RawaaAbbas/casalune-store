import Link from "next/link";
import { isAdmin } from "../lib/admin";

// A link to the "add product" form, shown only to the admin.
export default async function AdminAddProduct() {
  if (!(await isAdmin())) return null;

  return (
    <div className="px-6 pb-4 text-[13px]">
      <Link href="/admin#add-product" className="underline underline-offset-4">
        Add product
      </Link>
    </div>
  );
}
