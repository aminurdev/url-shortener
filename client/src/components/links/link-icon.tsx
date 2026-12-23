import { Globe } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { proxied } from "@/lib/link-preview";
import { cn } from "@/lib/utils";
import { ShortLink } from "@/types";

/** The link's own icon, else the destination's favicon, else a globe. */
export function LinkIcon({
  link,
  className,
}: {
  link: Pick<ShortLink, "iconUrl" | "logo">;
  className?: string;
}) {
  const isFavicon = !link.iconUrl;
  const src = link.iconUrl || (link.logo ? proxied(link.logo) : undefined);
  return (
    <Avatar className={cn("h-10 w-10 rounded-lg border bg-muted", className)}>
      <AvatarImage
        src={src}
        alt=""
        className={cn("object-cover", isFavicon && "bg-white object-contain p-[20%]")}
      />
      <AvatarFallback className="rounded-none bg-muted">
        <Globe className="h-[45%] w-[45%] text-muted-foreground" />
      </AvatarFallback>
    </Avatar>
  );
}
