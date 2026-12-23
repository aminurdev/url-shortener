import Image from "next/image";
import { Button } from "@/components/ui/button";
import { API_BASE_URL } from "@/utils/apiInstance";

/** Starts Google sign-in; the API returns people to `next` afterwards. */
export const GoogleButton = ({ next }: { next: string }) => (
  <div className="space-y-4">
    <Button variant="outline" className="w-full" asChild>
      <a href={`${API_BASE_URL}/auth/google?next=${encodeURIComponent(next)}`}>
        <Image src="/assets/auth/google.svg" width={16} height={16} alt="" />
        Continue with Google
      </a>
    </Button>
    <div className="flex items-center gap-3 text-xs text-muted-foreground">
      <span className="h-px flex-1 bg-border" />
      <span>or</span>
      <span className="h-px flex-1 bg-border" />
    </div>
  </div>
);
