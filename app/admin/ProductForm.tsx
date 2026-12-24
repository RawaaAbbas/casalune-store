"use client";

import { useActionState, useState } from "react";
import Image from "next/image";
import {
  createProduct,
  updateProduct,
  type ProductFormState,
} from "../actions/products";
import type { Product } from "../lib/products";
import type { MenuEntry } from "../lib/menus";
import { COLLECTION_SECTIONS } from "../lib/sections";

const initialState: ProductFormState = {};

// A bit under the 4 MB server limit, to leave room for the other fields.
const MAX_IMAGE_BYTES = 3.5 * 1024 * 1024;

type Choice = { value: string; label: string };
type Group = { section: string; choices: Choice[] };

// One group per menu section: the whole section, then each category and each
// item inside it, exactly as they are in the menu.
function buildGroups(entries: MenuEntry[]): Group[] {
  return COLLECTION_SECTIONS.map((s) => {
    const choices: Choice[] = [
      { value: `section:${s.name}`, label: "Whole section" },
    ];
    const categories = entries.filter(
      (e) => e.section === s.name && e.parentId === null,
    );
    for (const category of categories) {
      choices.push({ value: `entry:${category.id}`, label: category.name });
      for (const item of entries.filter((e) => e.parentId === category.id)) {
        choices.push({
          value: `entry:${item.id}`,
          label: `${category.name} › ${item.name}`,
        });
      }
    }
    return { section: s.name, choices };
  });
}

export default function ProductForm({
  product,
  entries = [],
}: {
  product?: Product;
  entries?: MenuEntry[];
}) {
  const [state, formAction, pending] = useActionState(
    product ? updateProduct : createProduct,
    initialState,
  );
  const [imageError, setImageError] = useState<string | null>(null);

  const groups = buildGroups(entries);
  const allValues = groups.flatMap((g) => g.choices.map((c) => c.value));

  // Select the product's current place, if it is still in the list.
  const sectionValue = product?.section ? `section:${product.section}` : "";
  const entryValue = product?.menuEntryId ? `entry:${product.menuEntryId}` : "";
  const defaultPlacement = allValues.includes(entryValue)
    ? entryValue
    : allValues.includes(sectionValue)
      ? sectionValue
      : "";

  return (
    <form
      action={formAction}
      className="mt-10 space-y-5 border-t border-black/10 pt-8 text-sm"
    >
      <h2 className="text-lg font-light">
        {product ? "Edit product" : "Add a product"}
      </h2>

      {product && <input type="hidden" name="id" value={product.id} />}

      <label className="block">
        <span className="text-neutral-600">Name</span>
        <input
          name="name"
          required
          maxLength={100}
          defaultValue={product?.name}
          className="mt-1 w-full border-b border-black/30 py-2 outline-none"
        />
      </label>

      <label className="block">
        <span className="text-neutral-600">Price (USD)</span>
        <input
          name="price"
          type="number"
          required
          min="0"
          step="0.01"
          defaultValue={product?.price}
          className="mt-1 w-full border-b border-black/30 py-2 outline-none"
        />
      </label>

      <label className="block">
        <span className="text-neutral-600">Color</span>
        <input
          name="color"
          type="color"
          defaultValue={product?.color ?? "#e9e4dc"}
          className="mt-1 block h-10 w-16 cursor-pointer"
        />
      </label>

      <label className="block">
        <span className="text-neutral-600">Where it belongs</span>
        <select
          name="placement"
          defaultValue={defaultPlacement}
          className="mt-1 w-full cursor-pointer border-b border-black/30 bg-transparent py-2 outline-none"
        >
          <option value="">Nowhere</option>
          {groups.map((group) => (
            <optgroup key={group.section} label={group.section}>
              {group.choices.map((choice) => (
                <option key={choice.value} value={choice.value}>
                  {choice.label}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
        <span className="mt-1 block text-xs text-neutral-500">
          Every product shows in New In. Pick a section, or a category or item
          inside it, to show the product on that menu page too.
        </span>
      </label>

      <div>
        {product?.image && (
          <Image
            src={product.image}
            alt={product.name}
            width={80}
            height={100}
            className="mb-3 h-24 w-auto object-cover"
          />
        )}
        <label className="block">
          <span className="text-neutral-600">
            {product?.image
              ? "Replace picture (optional)"
              : "Picture (optional)"}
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
        <p className="mt-1 text-xs text-neutral-500">
          JPG, PNG or WebP, up to 3.5 MB.
        </p>
        {imageError && (
          <p role="alert" className="mt-1 text-red-600">
            {imageError}
          </p>
        )}
      </div>

      {state.error && (
        <p role="alert" className="text-red-600">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="cursor-pointer border border-black px-6 py-3 transition-colors hover:bg-black hover:text-white disabled:cursor-wait disabled:opacity-50"
      >
        {pending ? "Saving…" : product ? "Save changes" : "Add product"}
      </button>
    </form>
  );
}
