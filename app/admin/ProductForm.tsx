"use client";

import { useActionState } from "react";
import {
  createProduct,
  updateProduct,
  type ProductFormState,
} from "../actions/products";
import type { Product } from "../lib/products";

const initialState: ProductFormState = {};

export default function ProductForm({ product }: { product?: Product }) {
  const [state, formAction, pending] = useActionState(
    product ? updateProduct : createProduct,
    initialState,
  );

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
