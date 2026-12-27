"use client";

import type { AdminBlogPost } from "@taj/types";

import { PublishedBadge } from "../Badge";
import { ListScreen } from "../ListScreen";
import { Thumb } from "../Thumb";

const date = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "Asia/Kolkata" });

export function BlogList() {
  return (
    <ListScreen<AdminBlogPost>
      resource="posts"
      title="Blog"
      description="Articles on the Blog page, newest first by the date on each post."
      newLabel="Write a post"
      emptyTitle="No blog posts yet"
      reorderable={false}
      columns={[
        {
          header: "Post",
          cell: (p) => (
            <div className="flex items-center gap-3">
              <Thumb media={p.coverImage} />
              <div className="flex max-w-xl flex-col gap-0.5">
                <span className="font-semibold">{p.title}</span>
                <span className="line-clamp-1 text-sm text-ink-muted">{p.excerpt}</span>
              </div>
            </div>
          ),
        },
        {
          header: "Date",
          cell: (p) => (
            <span className="text-sm whitespace-nowrap">
              {date.format(new Date(p.publishedAt))}
            </span>
          ),
          className: "w-32",
        },
        {
          header: "Status",
          cell: (p) => <PublishedBadge published={p.published} />,
          className: "w-28",
        },
      ]}
    />
  );
}
