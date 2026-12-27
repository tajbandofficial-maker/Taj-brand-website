import type { Metadata } from "next";

import { GoogleReviewsSettings } from "@/components/admin/screens/GoogleReviewsSettings";

export const metadata: Metadata = { title: "Google reviews" };

export default function Page() {
  return <GoogleReviewsSettings />;
}
