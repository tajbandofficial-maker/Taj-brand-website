import type { AdminGalleryCategory } from "@taj/types";

export const categoryLabels: Record<AdminGalleryCategory, string> = {
  BARAAT: "Baraat",
  BAND: "Band",
  DHOL: "Dhol",
  SHEHNAI: "Shehnai",
  CARS_CHATTAR: "Cars & chattar",
  LIGHTING: "Lighting",
  VIDEO: "Video",
};

export { parseYouTubeId } from "@taj/types";

/** True for youtube.com/shorts/… links, which are always vertical Shorts. */
export const isShortsUrl = (input: string): boolean => /youtube\.com\/shorts\//i.test(input);
