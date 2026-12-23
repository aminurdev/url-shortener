import { ReactNode } from "react";

export const AuthPanel = ({
  title,
  description,
  children,
  footer,
}: {
  title: string;
  description?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
}) => (
  <div>
    <div className="rounded-lg border bg-card p-6 sm:p-7">
      <div className="space-y-1">
        <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>
      {children && <div className="mt-6 space-y-4">{children}</div>}
    </div>
    {footer && <p className="mt-4 text-center text-sm text-muted-foreground">{footer}</p>}
  </div>
);

export const textLink = "font-medium text-foreground underline underline-offset-4 hover:text-muted-foreground";
