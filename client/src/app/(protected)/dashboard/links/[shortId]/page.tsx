import type { Metadata } from "next";
import { LinkDetails } from "@/components/links/link-details";

export const metadata: Metadata = { title: "Link" };

export default function Page({ params }: { params: { shortId: string } }) {
  return <LinkDetails shortId={decodeURIComponent(params.shortId)} />;
}
