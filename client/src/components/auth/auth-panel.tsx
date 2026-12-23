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
  <div className="w-full max-w-sm">
    <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
    {description && <p className="mt-1.5 text-muted-foreground">{description}</p>}
    <div className="mt-7 space-y-5">{children}</div>
    {footer && <p className="mt-6 text-sm text-muted-foreground">{footer}</p>}
  </div>
);

export const textLink = "font-medium text-primary hover:underline";
