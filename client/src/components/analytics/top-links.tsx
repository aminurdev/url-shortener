import Link from "next/link";
import { LinkIcon } from "@/components/links/link-icon";
import { displayUrl, formatNumber, linkTitle } from "@/lib/format";
import { ShortLink } from "@/types";

export function TopLinks({ links }: { links: ShortLink[] }) {
  return (
    <section className="rounded-lg border bg-card">
      <h2 className="border-b px-5 py-4 text-sm font-semibold">Top links, all time</h2>
      {links.length ? (
        <ul className="p-2">
          {links.map((link) => (
            <li key={link._id}>
              <Link
                href={`/dashboard/links/${link.shortId}`}
                className="flex items-center gap-3 rounded-md px-3 py-2 hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <LinkIcon link={link} className="h-8 w-8 rounded-md" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{linkTitle(link)}</span>
                  <span className="block truncate font-mono text-xs text-muted-foreground">
                    {displayUrl(link.shortURL)}
                  </span>
                </span>
                <span className="text-sm font-semibold tabular-nums">
                  {formatNumber(link.totalClicks)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="px-5 py-10 text-center text-sm text-muted-foreground">No links yet.</p>
      )}
    </section>
  );
}
