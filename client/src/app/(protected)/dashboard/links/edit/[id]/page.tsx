import type { Metadata } from "next";
import { EditLink } from "@/components/links/edit-link";

export const metadata: Metadata = { title: "Edit link" };

export default function Page({ params }: { params: { id: string } }) {
  return <EditLink shortId={decodeURIComponent(params.id)} />;
}
