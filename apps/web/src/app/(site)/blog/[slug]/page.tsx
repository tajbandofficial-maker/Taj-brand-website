import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { BlogCard, postDate } from "@/components/site/BlogCard";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { CtaPanel } from "@/components/ui/CtaPanel";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { HeroBackdrop } from "@/components/ui/HeroBackdrop";
import { ImageFrame } from "@/components/ui/ImageFrame";
import { RichText } from "@/components/ui/RichText";
import { Section } from "@/components/ui/Section";
import { getPage, getPost, getPosts, getSiteSettings } from "@/lib/api/public";
import { postHref } from "@/lib/navigation";
import { buildMetadata } from "@/lib/page-metadata";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

// Rendered on first request and then cached — no build-time data fetching (§4.1, §6.2).
export const dynamicParams = true;
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const [post, settings] = await Promise.all([getPost(slug), getSiteSettings()]);
  if (!post) return {};
  return buildMetadata(settings, {
    title: post.seoTitle ?? post.title,
    description: post.seoDescription ?? post.excerpt,
    path: postHref(slug),
    image: post.image,
  });
}

export default async function BlogPostPage({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  const [post, posts, page, settings] = await Promise.all([
    getPost(slug),
    getPosts(),
    getPage("blog"),
    getSiteSettings(),
  ]);
  if (!post) notFound();

  const more = posts.filter((p) => p.slug !== slug).slice(0, 3);
  const waHref = buildWhatsAppUrl(
    settings.whatsapp,
    `Hi Taj Band, I read "${post.title}" on your blog. My wedding date is:`,
  );
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.seoDescription ?? post.excerpt,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    ...(post.image ? { image: post.image.url } : {}),
    author: post.author
      ? { "@type": "Person", name: post.author }
      : { "@type": "Organization", name: settings.businessName },
    publisher: { "@type": "Organization", name: settings.businessName },
    mainEntityOfPage: postHref(slug),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      {/* ── Title ────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-cocoa-900 text-cream-50">
        <HeroBackdrop
          glows={[{ className: "size-[560px] -right-[200px] -top-[240px]", drift: [-100, 80] }]}
        />
        <Container
          width="narrow"
          className="relative flex flex-col gap-5 pt-[clamp(20px,4vw,40px)] pb-[clamp(36px,5vw,64px)]"
        >
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Blog", href: "/blog" },
              { label: post.title },
            ]}
          />
          <div className="stagger flex flex-col gap-4 [--stagger-start:120ms]">
            <Eyebrow tone="dark">{page.text.eyebrow}</Eyebrow>
            <h1 className="m-0 text-[clamp(34px,5vw,52px)] leading-[1.1]">{post.title}</h1>
            <p className="m-0 text-sm text-sand-200">
              <time dateTime={post.publishedAt}>{postDate.format(new Date(post.publishedAt))}</time>
              {post.author && ` · ${post.author}`}
            </p>
          </div>
        </Container>
      </section>

      {/* ── Article ──────────────────────────────────────────── */}
      <Section width="narrow" spacing="compact" containerClassName="flex flex-col gap-8">
        {post.image && (
          <ImageFrame
            image={post.image}
            sizes="(min-width: 860px) 760px, 100vw"
            priority
            className="aspect-[16/9] rounded-[18px]"
          />
        )}
        <p className="m-0 text-lead text-cocoa-900">{post.excerpt}</p>
        <RichText text={post.body} />
        <CtaPanel
          variant="bar"
          className="mt-4"
          title={page.text.ctaTitle}
          actions={
            <>
              <ButtonLink href={waHref} variant="whatsapp">
                WhatsApp us
              </ButtonLink>
              <ButtonLink href="/contact">Check your date</ButtonLink>
            </>
          }
        />
      </Section>

      {/* ── More posts ───────────────────────────────────────── */}
      {more.length > 0 && (
        <Section tone="sand" spacing="compact">
          <h2 className="m-0 mb-6 text-subsection text-cocoa-900">More from the blog</h2>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,280px),1fr))] gap-5">
            {more.map((p) => (
              <BlogCard key={p.slug} post={p} />
            ))}
          </div>
        </Section>
      )}
    </>
  );
}
