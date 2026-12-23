import Link from "next/link";
import { ReactNode, Suspense } from "react";
import { SAMPLES } from "@/components/landing/samples";
import { ChatPreview } from "@/components/links/chat-preview";
import { Logo } from "@/components/logo";

const [shop, event, cafe] = SAMPLES;
const MESSAGES = [
  { sample: event, reply: "Are you coming on Saturday?", url: "https://your.link/rooftop" },
  { sample: cafe, reply: "Where should we eat?", url: "https://your.link/lunch" },
  { sample: shop, reply: "Which shop was it again?", url: "https://your.link/spring-sale" },
];

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid grid-cols-1 min-h-screen bg-background lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)]">
      <div className="flex flex-col px-5 py-6 sm:px-8">
        <Link href="/" className="self-start" aria-label="Shorten home">
          <Logo />
        </Link>
        <main className="flex flex-1 items-center justify-center py-10">
          {/* The forms read the URL's query, which only the browser knows */}
          <Suspense>{children}</Suspense>
        </main>
      </div>
      <div aria-hidden className="hidden flex-col justify-center gap-3 bg-chat-wall px-10 lg:flex">
        {MESSAGES.map(({ sample, reply, url }) => (
          <div key={url} className="space-y-3">
            <p className="w-fit rounded-xl rounded-tl-sm bg-background px-3 py-2 text-sm shadow-sm">
              {reply}
            </p>
            <ChatPreview
              preview={{
                title: sample.title,
                description: sample.description,
                image: sample.icon,
                imageKind: "icon",
              }}
              shortURL={url}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
