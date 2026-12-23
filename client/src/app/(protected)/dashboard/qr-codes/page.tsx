import type { Metadata } from "next";
import { QrCodesList } from "@/components/qr-codes/qr-codes-list";

export const metadata: Metadata = { title: "QR codes" };

export default function Page() {
  return <QrCodesList />;
}
