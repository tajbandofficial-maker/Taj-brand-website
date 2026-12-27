import type { BlogPostCard } from "@taj/types";
import Link from "next/link";

import { ImageFrame } from "@/components/ui/ImageFrame";
import { postHref } from "@/lib/navigation";

/** "24 December 2026", in India time. */
export const postDate = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});

/** Photo card in the /blog list and "More from the blog". */
export function BlogCard({ post }: { post: BlogPostCard }) {
  return (
    <Link
      href={postHref(post.slug)}
      className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-white text-ink transition-[border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-gold-500 hover:text-ink"
    >
      <ImageFrame
        image={post.image}
        sizes="(min-width: 1100px) 360px, (min-width: 700px) 50vw, 100vw"
        placeholder={post.title}
        className="aspect-[16/10]"
        imageClassName="transition-transform duration-500 group-hover:scale-105"
      />
      <div className="flex flex-1 flex-col gap-2 px-5 pt-4 pb-5">
        <time dateTime={post.publishedAt} className="text-xs text-ink-muted">
          {postDate.format(new Date(post.publishedAt))}
        </time>
        <h2 className="m-0 text-[22px] leading-snug text-cocoa-900">{post.title}</h2>
        <p className="m-0 line-clamp-3 text-sm leading-normal text-ink-muted">{post.excerpt}</p>
        <span className="mt-auto pt-1.5 text-sm font-semibold text-gold-700">Read more →</span>
      </div>
    </Link>
  );
}
