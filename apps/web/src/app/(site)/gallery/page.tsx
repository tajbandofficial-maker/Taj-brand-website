import { defaultVideoSettings } from "@taj/types";
import type { Metadata } from "next";

import { GalleryBento } from "@/components/site/GalleryBento";
import { VideoGallery } from "@/components/site/VideoGallery";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { getGallery, getPage, getSiteSettings, getVideos } from "@/lib/api/public";
import { pageMetadata } from "@/lib/page-metadata";

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata("gallery");
}

export default async function GalleryPage() {
  const [page, settings, images, allVideos] = await Promise.all([
    getPage("gallery"),
    getSiteSettings(),
    getGallery(),
    getVideos(),
  ]);
  const t = page.text;
  // A preview of the newest full videos (count set in Admin → Videos; 0 hides the block).
  const videos = allVideos
    .filter((v) => v.format === "FULL")
    .slice(0, (settings.videos ?? defaultVideoSettings).galleryLimit);

  return (
    <>
      <Container className="pt-[clamp(36px,6vw,72px)] pb-[clamp(48px,7vw,80px)]">
        <div className="stagger [--stagger-start:80ms]">
          <SectionHeader as="h1" size="page" eyebrow={t.eyebrow} title={t.title} />
        </div>
        <div className="mt-3.5">
          <GalleryBento images={images} />
        </div>
      </Container>

      {videos.length > 0 && (
        <Section tone="dark" spacing="compact">
          <SectionHeader
            tone="dark"
            size="sub"
            title={t.videosTitle}
            description={t.videosText}
            action={{ label: t.videosLink, href: "/videos" }}
            className="mb-6"
          />
          <VideoGallery
            videos={videos}
            className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,300px),1fr))] gap-4"
          />
        </Section>
      )}
    </>
  );
}
