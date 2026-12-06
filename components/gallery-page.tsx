import { GalleryGrid } from "@/components/gallery-grid";
import { galleries, type GalleryCategory } from "@/lib/gallery";
import { starterGalleryImages } from "@/lib/starter-gallery";

export function GalleryPage({ category }: { category: GalleryCategory }) {
  const gallery = galleries[category];
  const images = starterGalleryImages[category];

  return (
    <main className="gallery-page">
      <h1 className="sr-only">{gallery.title}</h1>
      <GalleryGrid images={images} />
    </main>
  );
}
