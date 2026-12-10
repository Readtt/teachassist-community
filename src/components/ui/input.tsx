import * as React from "react";

import { cn } from "~/lib/utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "bg-card border-input placeholder:text-muted-foreground flex h-10 w-full min-w-0 rounded-md border px-3 text-sm transition-[border-color,box-shadow] outline-none disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
        "hover:border-[#c9c9c9] dark:hover:border-[#454545]",
        "focus-visible:border-foreground/40 focus-visible:ring-ring/25 focus-visible:ring-[3px]",
        // Invalid fields keep a crisp red border; focus adds a thin red ring so keyboard focus stays visible.
        "aria-invalid:border-danger aria-invalid:focus-visible:border-danger aria-invalid:focus-visible:ring-danger/20 aria-invalid:focus-visible:ring-2",
        "[&::-webkit-search-cancel-button]:hidden",
        className,
      )}
      {...props}
    />
  );
}

export { Input };
