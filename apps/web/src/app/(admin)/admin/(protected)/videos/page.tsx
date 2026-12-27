import type { Metadata } from "next";

import { VideosSettings } from "@/components/admin/screens/VideosSettings";

export const metadata: Metadata = { title: "Videos" };

export default function Page() {
  return <VideosSettings />;
}
