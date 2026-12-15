"use client";

import { deleteMenuEntry } from "../../actions/menus";

// Asks for confirmation, then deletes the entry.
// If the entry is a category, its items are deleted with it.
export default function DeleteMenuButton({
  id,
  name,
  hasItems,
}: {
  id: number;
  name: string;
  hasItems?: boolean;
}) {
  const message = hasItems
    ? `Delete "${name}" and all the items inside it? This cannot be undone.`
    : `Delete "${name}"? This cannot be undone.`;

  return (
    <form
      action={deleteMenuEntry}
      onSubmit={(e) => {
        if (!confirm(message)) e.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button
        type="submit"
        className="cursor-pointer text-sm text-red-600 underline underline-offset-4"
      >
        Delete
      </button>
    </form>
  );
}
