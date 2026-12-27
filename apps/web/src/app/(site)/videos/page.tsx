import { defaultVideoSettings } from "@taj/types";
import type { Metadata } from "next";

import { VideoGallery } from "@/components/site/VideoGallery";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { getPage, getSiteSettings, getVideos } from "@/lib/api/public";
import { pageMetadata } from "@/lib/page-metadata";

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata("videos");
}

const jumpLink =
  "inline-flex min-h-10 items-center gap-2 rounded-full border border-sand-300 bg-white px-4 text-sm font-semibold text-cocoa-900 transition-colors hover:border-gold-500";

/** The newest published gallery videos, split into full (landscape) videos and vertical Shorts. */
export default async function VideosPage() {
  const [page, settings, videos] = await Promise.all([
    getPage("videos"),
    getSiteSettings(),
    getVideos(),
  ]);
  const t = page.text;
  // How many of each, and the channel, are set in Admin → Videos; the button leads to the rest.
  const { fullLimit, shortsLimit, channelUrl } = settings.videos ?? defaultVideoSettings;
  const full = videos.filter((v) => v.format === "FULL").slice(0, fullLimit);
  const shorts = videos.filter((v) => v.format === "SHORT").slice(0, shortsLimit);
  const channel = channelUrl ?? settings.socials.youtube;

  return (
    <>
      <Container className="pt-[clamp(36px,6vw,72px)] pb-[clamp(32px,5vw,56px)]">
        <div className="stagger [--stagger-start:80ms]">
          <SectionHeader
            as="h1"
            size="page"
            eyebrow={t.eyebrow}
            title={t.title}
            description={t.text}
          />
        </div>
        {full.length > 0 && shorts.length > 0 && (
          <nav aria-label="Jump to" className="mt-6 flex flex-wrap gap-2.5">
            <a href="#full-videos" className={jumpLink}>
              {t.fullTitle}
            </a>
            <a href="#shorts" className={jumpLink}>
              {t.shortsTitle}
            </a>
          </nav>
        )}
        {videos.length === 0 && (
          <p className="mt-8 text-base text-ink-muted">New videos are on their way.</p>
        )}
      </Container>

      {full.length > 0 && (
        <Section tone="dark" spacing="compact" id="full-videos" className="scroll-mt-24">
          <SectionHeader tone="dark" size="sub" title={t.fullTitle} className="mb-6" />
          <VideoGallery
            videos={full}
            title={`Taj Band · ${t.fullTitle}`}
            className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,300px),1fr))] gap-x-4 gap-y-6"
          />
        </Section>
      )}

      {shorts.length > 0 && (
        <Section spacing="compact" id="shorts" className="scroll-mt-24">
          <SectionHeader size="sub" title={t.shortsTitle} className="mb-6" />
          <VideoGallery
            videos={shorts}
            title={`Taj Band · ${t.shortsTitle}`}
            className="grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6"
          />
        </Section>
      )}

      {channel && videos.length > 0 && (
        <Container className="flex justify-center pb-[clamp(48px,7vw,80px)]">
          <ButtonLink href={channel} variant="dark" target="_blank" rel="noopener noreferrer">
            {t.channelButton}
          </ButtonLink>
        </Container>
      )}
    </>
  );
}
