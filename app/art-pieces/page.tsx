import type { Metadata } from "next";

import { GalleryPage } from "@/components/gallery-page";

export const metadata: Metadata = { title: "Art Pieces" };

export default function ArtPiecesPage() {
  return <GalleryPage category="art" />;
}
