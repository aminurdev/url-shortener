import type { Metadata } from "next";
import { CreateLink } from "@/components/links/create-link";

export const metadata: Metadata = { title: "Create link" };

export default function Page() {
  return <CreateLink />;
}
