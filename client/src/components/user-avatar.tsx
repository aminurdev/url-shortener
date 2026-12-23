import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { initials } from "@/lib/format";
import { cn } from "@/lib/utils";
import { User } from "@/types";

export const UserAvatar = ({
  user,
  className,
}: {
  user: Pick<User, "name" | "avatar">;
  className?: string;
}) => (
  <Avatar className={cn("h-8 w-8 rounded-md", className)}>
    <AvatarImage src={user.avatar ?? undefined} alt="" className="object-cover" />
    <AvatarFallback className="rounded-md bg-primary/10 font-medium text-primary">
      {initials(user.name)}
    </AvatarFallback>
  </Avatar>
);
