import { GalleryApp } from "@/components/gallery/gallery-app";
import { listPhotosInFolder, hydratePhotoDtos } from "@/lib/gallery-fs";
import { getSettings } from "@/lib/settings-store";
import { listTags } from "@/lib/tags-store";
import { listPathsByTag } from "@/lib/photo-tags-store";
import type { PhotoDto, Tag } from "@/lib/types";

interface PageProps {
  searchParams: Promise<{ tag?: string; recursive?: string }>;
}

export default async function Home({ searchParams }: PageProps) {
  const { tag: tagId, recursive } = await searchParams;

  const [settings, tags] = await Promise.all([getSettings(), listTags()]);

  let photos: PhotoDto[];
  let activeTag: Tag | null = null;

  if (tagId) {
    activeTag = tags.find((t) => t.id === tagId) ?? null;
    photos = activeTag ? await hydratePhotoDtos(await listPathsByTag(tagId)) : [];
  } else {
    photos = await listPhotosInFolder(settings.activeGalleryPath, recursive === "1");
  }

  return (
    <GalleryApp
      activeGalleryPath={settings.activeGalleryPath}
      tags={tags}
      photos={photos}
      activeTag={activeTag}
    />
  );
}
