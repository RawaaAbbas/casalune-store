import "server-only";
import { put } from "@vercel/blob";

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
