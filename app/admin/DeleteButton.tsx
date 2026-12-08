"use client";

import { deleteProduct } from "../actions/products";

export default function DeleteButton({
  id,
  name,
}: {
  id: string;
  name: string;
}) {
  return (
    <form
      action={deleteProduct}
      onSubmit={(e) => {
        if (!confirm(`Delete "${name}"? This cannot be undone.`)) {
          e.preventDefault();
        }
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button
        type="submit"
        className="cursor-pointer text-neutral-500 underline underline-offset-4 hover:text-red-600"
      >
        Delete
      </button>
    </form>
  );
}
