import type { Metadata } from "next";

import { BlogList } from "@/components/admin/screens/BlogList";

export const metadata: Metadata = { title: "Blog" };

export default function Page() {
  return <BlogList />;
}
