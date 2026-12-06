export const galleries = {
  functional: { title: "Functional Ware" },
  art: { title: "Art Pieces" },
} as const;

export type GalleryCategory = keyof typeof galleries;

export type GalleryImage = {
  id: string;
  url: string;
  width: number;
  height: number;
  alt: string;
};
