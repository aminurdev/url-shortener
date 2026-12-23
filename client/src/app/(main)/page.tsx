<<<<<<< HEAD
import { BarChart3, Link2, QrCode, SlidersHorizontal } from "lucide-react";
import { ShortenForm } from "@/components/landing/shorten-form";

const CAPABILITIES = [
  {
    icon: SlidersHorizontal,
    title: "Custom chat previews",
    description:
      "Set your own title, description, and icon so links look right in WhatsApp, Telegram, and Slack.",
  },
  {
    icon: BarChart3,
    title: "Clear click analytics",
    description:
      "Track clicks over time, locations, devices, browsers, referrers, and individual click logs.",
  },
  {
    icon: QrCode,
    title: "Instant QR codes",
    description:
      "Generate a downloadable QR code for any short link. Every scan counts in your analytics.",
  },
  {
    icon: Link2,
    title: "Editable destinations",
    description:
      "Use custom aliases, add expiration dates, organize with tags, or update destinations anytime.",
  },
];

export default function HomePage() {
  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6">
      <section className="py-20 text-center sm:py-28">
        <h1 className="mx-auto max-w-2xl text-3xl font-semibold tracking-tight sm:text-5xl">
          Short links, built simply.
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
          Shorten any URL, customize how it appears when shared, and track every click in one place.
        </p>
        <div className="mx-auto mt-8 max-w-lg">
          <ShortenForm />
        </div>
      </section>

      <section id="features" className="border-t py-16">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
          {CAPABILITIES.map(({ icon: Icon, title, description }) => (
            <div key={title} className="flex gap-3.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border bg-card text-foreground">
                <Icon className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-sm font-semibold">{title}</h2>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
=======
import AboutLinks from "@/components/public/about";
import Action from "@/components/public/action";
import Hero from "@/components/public/hero";
import QRCode from "@/components/public/qr-generator";
import { Testimonials } from "@/components/public/testimonial";

export default function Home() {
  return (
    <div className="">
      <Hero />
      <Action />
      <AboutLinks />
      <QRCode />
      <Testimonials />
>>>>>>> 9fff1dd0bef20d5a120e3c532d4f429ec0c5b138
    </div>
  );
}
