import type { Metadata } from "next";
import Link from "next/link";
import { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Help",
  description: "How to shorten links, change their chat preview, and read your analytics.",
};

const TOPICS: { id: string; title: string; content: ReactNode }[] = [
  {
    id: "shorten",
    title: "Shorten a link",
    content: (
      <>
        <p>
          Paste a URL on your{" "}
          <Link href="/dashboard" className="font-medium text-primary hover:underline">
            overview
          </Link>{" "}
          and choose Shorten. To pick the address, title or icon first, choose{" "}
          <Link
            href="/dashboard/links/create"
            className="font-medium text-primary hover:underline"
          >
            Create link
          </Link>{" "}
          instead.
        </p>
        <p>
          A custom address can have 3 to 30 letters, numbers, hyphens and underscores. Capital
          letters matter: <code>Sale</code> and <code>sale</code> are different links.
        </p>
      </>
    ),
  },
  {
    id: "preview",
    title: "Choose what people see in a chat",
    content: (
      <>
        <p>
          When you send a link, apps like WhatsApp, Messenger and Telegram show a small card with a
          title and picture. Under Chat preview you can set the icon, title and description of that
          card. Anything you leave empty comes from the page the link opens.
        </p>
        <p>
          Any image works as an icon. It’s resized to a 512 × 512 square, and transparent areas
          become white.
        </p>
      </>
    ),
  },
  {
    id: "old-preview",
    title: "The chat still shows the old title or icon",
    content: (
      <>
        <p>
          Chat apps remember the card of a link they’ve seen before, often for days. Messages you
          already sent keep the old card.
        </p>
        <p>
          To see a change straight away, add something to the end when you send it, like{" "}
          <code>?2</code>, or give the link a new address. For Facebook and Messenger you can also
          refresh the card with the{" "}
          <a
            href="https://developers.facebook.com/tools/debug/"
            className="font-medium text-primary hover:underline"
          >
            Sharing Debugger
          </a>
          .
        </p>
      </>
    ),
  },
  {
    id: "edit",
    title: "Edit, archive or delete a link",
    content: (
      <>
        <p>
          You can change where a link goes at any time, and everyone who has it will reach the new
          page. If you change its address, the old address stops working.
        </p>
        <p>
          Archiving turns a link off but keeps its clicks, and you can restore it later. Deleting
          removes both for good.
        </p>
      </>
    ),
  },
  {
    id: "expiry",
    title: "When links expire",
    content: (
      <p>
        A new link works for one month unless you choose another date or Never. After that, visitors
        see a page that says it has expired. Set a later date to bring it back.
      </p>
    ),
  },
  {
    id: "clicks",
    title: "What counts as a click",
    content: (
      <>
        <p>
          Every time a person opens the link or scans its QR code. Chat apps loading the preview,
          search engines and other bots aren’t counted.
        </p>
        <p>
          Locations come from the visitor’s network, so they’re approximate and some are unknown.
          “Direct or chat app” means the app didn’t say where the visitor came from, which is
          normal for WhatsApp.
        </p>
      </>
    ),
  },
  {
    id: "qr",
    title: "Print a QR code",
    content: (
      <p>
        Open a link’s QR code to change its colour and download it. Use the SVG for print, since it
        stays sharp at any size. The code holds the short link, so you can change the destination
        after printing, but not the address.
      </p>
    ),
  },
];

export default function HelpPage() {
  return (
    <div className="mx-auto grid grid-cols-1 max-w-5xl gap-10 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-16">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Help</h1>
        <nav aria-label="Topics" className="mt-5 lg:sticky lg:top-24">
          <ul className="space-y-2 text-sm text-muted-foreground">
            {TOPICS.map(({ id, title }) => (
              <li key={id}>
                <a href={`#${id}`} className="hover:text-foreground">
                  {title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="divide-y">
        {TOPICS.map(({ id, title, content }) => (
          <section key={id} id={id} className="scroll-mt-20 py-7 first:pt-0">
            <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
            <div className="mt-2.5 max-w-prose space-y-3 leading-relaxed text-muted-foreground [&_code]:rounded [&_code]:bg-muted [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:text-sm [&_code]:text-foreground">
              {content}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
