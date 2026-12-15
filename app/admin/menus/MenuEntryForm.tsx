"use client";

import { useActionState, useState } from "react";
import Image from "next/image";
import {
  createMenuEntry,
  updateMenuEntry,
  type MenuFormState,
} from "../../actions/menus";
import type { MenuEntry } from "../../lib/menus";

const initialState: MenuFormState = {};

// A bit under the 4 MB server limit, to leave room for the other fields.
const MAX_IMAGE_BYTES = 3.5 * 1024 * 1024;

// Add mode: pass `section` (and `parentId` to add an item inside a category).
// Edit mode: pass `entry`.
export default function MenuEntryForm({
  section,
  parentId,
  entry,
}: {
  section?: string;
  parentId?: number;
  entry?: MenuEntry;
}) {
  const [state, formAction, pending] = useActionState(
    entry ? updateMenuEntry : createMenuEntry,
    initialState,
  );
  const [imageError, setImageError] = useState<string | null>(null);

  return (
    <form action={formAction} className="mt-3 space-y-3 text-sm">
      {entry ? (
        <input type="hidden" name="id" value={entry.id} />
      ) : (
        <>
          <input type="hidden" name="section" value={section ?? ""} />
          <input type="hidden" name="parentId" value={parentId ?? ""} />
        </>
      )}

      <label className="block">
        <span className="text-neutral-600">Name</span>
        <input
          name="name"
          required
          maxLength={60}
          defaultValue={entry?.name}
          className="mt-1 w-full border-b border-black/30 py-2 outline-none"
        />
      </label>

      <div>
        {entry?.image && (
          <Image
            src={entry.image}
            alt={entry.name}
            width={80}
            height={100}
            className="mb-2 h-20 w-auto object-cover"
          />
        )}
        <label className="block">
          <span className="text-neutral-600">
            {entry?.image ? "Replace picture (optional)" : "Picture (optional)"}
          </span>
          <input
            name="image"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file && file.size > MAX_IMAGE_BYTES) {
                setImageError("Image must be 3.5 MB or smaller.");
                e.target.value = "";
              } else {
                setImageError(null);
              }
            }}
            className="mt-1 block w-full"
          />
        </label>
        {imageError && (
          <p role="alert" className="mt-1 text-red-600">
            {imageError}
          </p>
        )}
      </div>

      {entry?.image && (
        <label className="flex items-center gap-2">
          <input type="checkbox" name="removeImage" />
          <span>Remove picture</span>
        </label>
      )}

      {state.error && (
        <p role="alert" className="text-red-600">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="cursor-pointer border border-black px-5 py-2 transition-colors hover:bg-black hover:text-white disabled:cursor-wait disabled:opacity-50"
      >
        {pending ? "Saving…" : entry ? "Save changes" : "Add"}
      </button>
    </form>
  );
}
