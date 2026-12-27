"use client";

import type { AdminBlogPost } from "@taj/types";
import type { FormikErrors } from "formik";
import { Eye, Pencil } from "lucide-react";
import { useEffect, useState } from "react";

import { RichText } from "@/components/ui/RichText";
import { blankToNull, required, SLUG_PATTERN, slugify } from "@/lib/admin/form";
import { useEntityForm } from "@/lib/admin/use-entity-form";

import { AdminButton } from "../AdminButton";
import { EntityForm } from "../EntityForm";
import { MediaField } from "../fields/MediaField";
import { SwitchField } from "../fields/SwitchField";
import { TextAreaField } from "../fields/TextAreaField";
import { TextField } from "../fields/TextField";
import { PageHeader } from "../PageHeader";
import { Panel } from "../Panel";

type Values = {
  title: string;
  slug: string;
  excerpt: string;
  body: string;
  coverImageId: string | null;
  author: string;
  publishedAt: string;
  published: boolean;
  seoTitle: string;
  seoDescription: string;
};

/** yyyy-mm-dd in India, for a date input. */
const dayInIndia = (d: Date) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(d);

const toValues = (p?: AdminBlogPost): Values => ({
  title: p?.title ?? "",
  slug: p?.slug ?? "",
  excerpt: p?.excerpt ?? "",
  body: p?.body ?? "",
  coverImageId: p?.coverImageId ?? null,
  author: p?.author ?? "",
  publishedAt: dayInIndia(p ? new Date(p.publishedAt) : new Date()),
  published: p?.published ?? false,
  seoTitle: p?.seoTitle ?? "",
  seoDescription: p?.seoDescription ?? "",
});

function validate(v: Values): FormikErrors<Values> {
  const e: Record<string, string | undefined> = {
    title: required(v.title, "Title"),
    slug: !SLUG_PATTERN.test(v.slug)
      ? "Use lowercase words separated by hyphens, e.g. baraat-planning-tips"
      : undefined,
    excerpt: required(v.excerpt, "Summary"),
    body: required(v.body, "Article"),
    publishedAt: /^\d{4}-\d{2}-\d{2}$/.test(v.publishedAt) ? undefined : "Pick a date",
  };
  return Object.fromEntries(Object.entries(e).filter(([, m]) => m)) as FormikErrors<Values>;
}

const toPayload = (v: Values) => ({
  ...blankToNull(v, ["author", "seoTitle", "seoDescription"]),
  title: v.title.trim(),
  excerpt: v.excerpt.trim(),
  body: v.body.trim(),
});

const formatHelp = (
  <>
    Blank line = new paragraph · <code>## Heading</code> · <code>- list item</code> ·{" "}
    <code>**bold**</code> · <code>*italic*</code> · <code>[link text](https://…)</code> ·{" "}
    <code>![photo description](https://…)</code> on its own line for a photo (copy its link from the
    Image library). FAQ: <code>?? Question</code> with the answer on the next line; questions in a
    row become one collapsing list.
  </>
);

export function BlogForm({ id }: { id?: string }) {
  const { formik, query, isNew, onDelete, deleting } = useEntityForm<AdminBlogPost, Values>({
    resource: "posts",
    id,
    toValues,
    toPayload,
    validate,
    listHref: "/admin/posts",
    noun: "Post",
  });
  const { values, touched, setFieldValue } = formik;
  const [preview, setPreview] = useState(false);

  // New posts: suggest the web address from the title until it is edited by hand.
  useEffect(() => {
    if (isNew && !touched.slug) void setFieldValue("slug", slugify(values.title), false);
  }, [isNew, touched.slug, values.title, setFieldValue]);

  return (
    <>
      <PageHeader
        title={isNew ? "Write a post" : (query.data?.title ?? "Edit post")}
        back={{ href: "/admin/posts", label: "All posts" }}
      />
      <EntityForm
        formik={formik}
        loading={!isNew && query.isLoading}
        error={query.error}
        onRetry={() => void query.refetch()}
        cancelHref="/admin/posts"
        viewHref={!isNew && query.data?.published ? `/blog/${query.data.slug}` : undefined}
        onDelete={isNew ? undefined : () => void onDelete(query.data?.title ?? "")}
        deleting={deleting}
      >
        <Panel title="Post">
          <SwitchField
            name="published"
            label="Show on website"
            help="Keep it off while you write; turn on to publish."
          />
          <TextField name="title" label="Title" required maxLength={160} />
          <div className="grid gap-5 md:grid-cols-3">
            <TextField
              name="slug"
              label="Web address"
              required
              maxLength={80}
              help={`/blog/${values.slug || "…"}`}
            />
            <TextField
              name="publishedAt"
              label="Date"
              type="date"
              required
              help="Shown on the post. Newest first."
            />
            <TextField name="author" label="Author (optional)" maxLength={120} />
          </div>
          <TextAreaField
            name="excerpt"
            label="Summary"
            required
            rows={3}
            maxLength={400}
            help="One or two sentences on the blog list and under the title. Also the Google description if that is empty."
          />
          <MediaField
            name="coverImageId"
            label="Cover photo"
            help="Shown on the blog list and at the top of the post."
            initialMedia={query.data?.coverImage ?? null}
          />
        </Panel>

        <Panel
          title="Article"
          description={formatHelp}
          actions={
            <AdminButton size="sm" onClick={() => setPreview((p) => !p)}>
              {preview ? (
                <Pencil aria-hidden="true" className="size-4" />
              ) : (
                <Eye aria-hidden="true" className="size-4" />
              )}
              {preview ? "Edit" : "Preview"}
            </AdminButton>
          }
        >
          {preview ? (
            <div className="min-h-64 rounded-xl border border-line bg-cream-50 p-5">
              {values.body.trim() ? (
                <RichText text={values.body} />
              ) : (
                <p className="m-0 text-ink-muted">Nothing written yet.</p>
              )}
            </div>
          ) : (
            <TextAreaField name="body" label="Article" required rows={22} maxLength={100_000} />
          )}
        </Panel>

        <Panel
          title="Google & sharing (optional)"
          description="Leave empty to use the title, summary and cover photo."
        >
          <TextField
            name="seoTitle"
            label="Search title"
            maxLength={70}
            help="Up to ~60 characters."
          />
          <TextAreaField
            name="seoDescription"
            label="Search description"
            rows={2}
            maxLength={170}
          />
        </Panel>
      </EntityForm>
    </>
  );
}
