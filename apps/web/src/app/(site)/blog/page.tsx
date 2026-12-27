import type { Metadata } from "next";

import { BlogCard } from "@/components/site/BlogCard";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { getPage, getPosts } from "@/lib/api/public";
import { pageMetadata } from "@/lib/page-metadata";

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata("blog");
}

/** Published blog posts, newest first (Admin → Blog). */
export default async function BlogPage() {
  const [page, posts] = await Promise.all([getPage("blog"), getPosts()]);
  const t = page.text;

  return (
    <>
      <Container className="pt-[clamp(36px,6vw,72px)]">
        <div className="stagger [--stagger-start:80ms]">
          <SectionHeader
            as="h1"
            size="page"
            eyebrow={t.eyebrow}
            title={t.title}
            description={t.text}
          />
        </div>
      </Container>
      <Section spacing="compact">
        {posts.length === 0 ? (
          <p className="m-0 text-base text-ink-muted">{t.emptyText}</p>
        ) : (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,300px),1fr))] gap-5">
            {posts.map((p) => (
              <BlogCard key={p.slug} post={p} />
            ))}
          </div>
        )}
      </Section>
    </>
  );
}
