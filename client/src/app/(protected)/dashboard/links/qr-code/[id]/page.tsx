import type { Metadata } from "next";
import { QrCodeDetails } from "@/components/qr-codes/qr-code-details";

export const metadata: Metadata = { title: "QR code" };

export default function Page({ params }: { params: { id: string } }) {
  return <QrCodeDetails shortId={decodeURIComponent(params.id)} />;
}
