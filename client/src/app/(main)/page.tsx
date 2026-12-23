import { FaDiscord, FaFacebookMessenger, FaInstagram, FaSlack, FaTelegram, FaWhatsapp } from "react-icons/fa6";
import Link from "next/link";
import { Features } from "@/components/landing/features";
import { PreviewDemo } from "@/components/landing/preview-demo";
import { ShortenForm } from "@/components/landing/shorten-form";
import { Button } from "@/components/ui/button";

const APPS = [
  { name: "WhatsApp", icon: FaWhatsapp },
  { name: "Messenger", icon: FaFacebookMessenger },
  { name: "Telegram", icon: FaTelegram },
  { name: "Instagram", icon: FaInstagram },
  { name: "Slack", icon: FaSlack },
  { name: "Discord", icon: FaDiscord },
];

export default function HomePage() {
  return (
    <>
      <section className="mx-auto grid grid-cols-1 max-w-6xl items-center gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:gap-16">
        <div>
          <h1 className="text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl lg:text-[3.5rem]">
            Short links with your own title and icon
          </h1>
          <p className="mt-5 max-w-lg text-lg leading-relaxed text-muted-foreground">
            Paste a long URL and choose how it should look. When you send it in a chat, people see
            your title and icon instead of a bare address.
          </p>
          <div className="mt-8">
            <ShortenForm />
          </div>
          <ul className="mt-10 flex flex-wrap gap-x-5 gap-y-2.5 text-sm text-muted-foreground">
            {APPS.map(({ name, icon: Icon }) => (
              <li key={name} className="flex items-center gap-1.5">
                <Icon className="h-4 w-4" /> {name}
              </li>
            ))}
          </ul>
        </div>
        <PreviewDemo />
      </section>

      <div className="border-t bg-background">
        <Features />
      </div>

      <section className="border-t bg-canvas">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 px-4 py-14 sm:px-6">
          <h2 className="text-2xl font-semibold tracking-tight">
            Your next link can be ready in a minute
          </h2>
          <Button asChild size="lg">
            <Link href="/dashboard/links/create">Create a link</Link>
          </Button>
        </div>
      </section>
    </>
  );
}
