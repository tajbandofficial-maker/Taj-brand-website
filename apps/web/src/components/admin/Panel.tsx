import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

type Props = {
  title?: string;
  description?: ReactNode;
  /** Buttons at the right of the title. */
  actions?: ReactNode;
  className?: string;
  children: ReactNode;
};

/** White card that groups related fields or content. */
export function Panel({ title, description, actions, className, children }: Props) {
  return (
    <section className={cn("rounded-xl border border-line bg-white p-5 sm:p-6", className)}>
      {(title || description || actions) && (
        <header className="mb-5 flex flex-wrap items-start justify-between gap-3">
          <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-1">
            {title && <h2 className="m-0 font-sans text-base font-bold text-cocoa-900">{title}</h2>}
            {description && <p className="m-0 text-sm text-ink-muted">{description}</p>}
          </div>
          {actions && <div className="flex shrink-0 gap-2">{actions}</div>}
        </header>
      )}
      <div className="flex flex-col gap-5">{children}</div>
    </section>
  );
}
