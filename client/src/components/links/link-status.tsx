import { Badge } from "@/components/ui/badge";
import { formatDate, formatRelative } from "@/lib/format";
import { ShortLink } from "@/types";

const SOON_MS = 7 * 24 * 60 * 60 * 1000;

/** A badge when a link needs attention; nothing while it's simply live. */
export function LinkStatus({ link }: { link: ShortLink }) {
  if (link.archived) return <Badge variant="secondary">Archived</Badge>;
  if (!link.expirationDate) return null;
  if (link.isExpired) {
    return (
      <Badge variant="warning" title={formatDate(link.expirationDate)}>
        Expired {formatRelative(link.expirationDate)}
      </Badge>
    );
  }
  if (new Date(link.expirationDate).getTime() - Date.now() > SOON_MS) return null;
  return (
    <Badge variant="warning" title={formatDate(link.expirationDate)}>
      Expires {formatRelative(link.expirationDate)}
    </Badge>
  );
}
