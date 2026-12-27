import type { Metadata } from "next";

import { BlogForm } from "@/components/admin/screens/BlogForm";

export const metadata: Metadata = { title: "Write a post" };

export default function Page() {
  return <BlogForm />;
}
