import Image from "next/image";

import type { GalleryImage as GalleryImageData } from "@/lib/gallery";

export function GalleryImage({ image }: { image: GalleryImageData }) {
  const ratio = `${image.width} / ${image.height}`;

  return (
    <a
      className="gallery-image"
      href={image.url}
      rel="noreferrer"
      target="_blank"
      aria-label={`${image.alt}. Open full-size image in a new tab.`}
    >
      <Image
        src={image.url}
        sizes="(max-width: 699px) 92vw, (max-width: 1099px) 45vw, 30vw"
        width={image.width}
        height={image.height}
        style={{ aspectRatio: ratio }}
        alt={image.alt}
      />
    </a>
  );
}
