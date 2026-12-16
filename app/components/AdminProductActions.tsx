import Link from "next/link";
import { isAdmin } from "../lib/admin";
import DeleteButton from "../admin/DeleteButton";

// Shows Edit and Delete under the product, but only to the admin.
// Everyone else gets nothing (the component renders null).
export default async function AdminProductActions({
  id,
  name,
}: {
  id: string;
  name: string;
}) {
  if (!(await isAdmin())) return null;

  return (
    <div className="mt-4 flex items-center gap-6 border-t border-black/10 pt-4">
      <span className="text-neutral-500">Admin</span>
      <Link
        href={`/admin/products/${id}`}
        className="underline underline-offset-4"
      >
        Edit
      </Link>
      <DeleteButton id={id} name={name} />
    </div>
  );
}
