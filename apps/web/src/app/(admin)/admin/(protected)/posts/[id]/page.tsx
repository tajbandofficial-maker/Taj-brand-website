import type { Metadata } from "next";

import { BlogForm } from "@/components/admin/screens/BlogForm";

export const metadata: Metadata = { title: "Edit post" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  // key: remount when switching between records so the form resets cleanly.
  return <BlogForm key={id} id={id} />;
}
