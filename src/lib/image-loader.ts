"use client";

// Build estático: las variantes WebP las genera scripts/build-static-images.mjs con estos mismos anchos.
const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

export default function staticImageLoader({ src, width }: { src: string; width: number }) {
  return `${BASE_PATH}/_img${encodeURI(src.replace(/\.\w+$/, ""))}-${width}.webp`;
}
