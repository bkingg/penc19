import { createImageUrlBuilder } from "@sanity/image-url";
import { dataset, projectId } from "./client";

const builder = createImageUrlBuilder({ projectId, dataset });

export type SanityImage = {
  asset?: { _ref?: string; _id?: string };
  alt?: string;
  hotspot?: { x: number; y: number };
};

export function urlFor(source: SanityImage) {
  return builder.image(source);
}

/** CSS object-position from the image hotspot set in Sanity. */
export function hotspotPosition(img?: SanityImage) {
  if (!img?.hotspot) return undefined;
  return `${Math.round(img.hotspot.x * 100)}% ${Math.round(img.hotspot.y * 100)}%`;
}
