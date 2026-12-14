import "server-only";
import { del, put } from "@vercel/blob"; // NEW: del

const MAX_BYTES = 4 * 1024 * 1024; // 4 MB

// Allowed image types and the file extension we save them with.
const TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export type UploadResult = { url: string } | { error: string };

export async function uploadProductImage(
  file: File,
  name: string,
): Promise<UploadResult> {
  const ext = TYPES[file.type];
  if (!ext) return { error: "Image must be a JPG, PNG or WebP file." };
  if (file.size > MAX_BYTES) return { error: "Image must be 4 MB or smaller." };

  try {
    const blob = await put(`products/${name}.${ext}`, file, {
      access: "public",
      addRandomSuffix: true,
    });
    return { url: blob.url };
  } catch {
    return { error: "Could not upload the image. Please try again." };
  }
}

// NEW: remove a picture from the store when it is no longer used.
export async function deleteProductImage(url: string | null | undefined) {
  if (!url) return;

  // Only touch files that live in our own Blob store.
  let host: string;
  try {
    host = new URL(url).hostname;
  } catch {
    return;
  }
  if (!host.endsWith(".public.blob.vercel-storage.com")) return;

  try {
    await del(url);
  } catch {
    // Not critical: the product is already saved, a leftover file is harmless.
  }
}
