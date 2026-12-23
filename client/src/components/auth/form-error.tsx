import { TriangleAlert } from "lucide-react";

export const FormError = ({ message }: { message?: string | null }) =>
  message ? (
    <p
      role="alert"
      className="flex items-center gap-2 rounded-md bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
    >
      <TriangleAlert className="h-4 w-4 shrink-0" /> {message}
    </p>
  ) : null;
