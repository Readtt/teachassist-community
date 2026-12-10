import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";

import { cn } from "~/lib/utils";

// Geist badges: small pill, 12px medium text. "chip" is the grey repo-pill from project cards.
const badgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center justify-center gap-1 rounded-full font-medium whitespace-nowrap [&>svg]:pointer-events-none [&>svg]:size-3",
  {
    variants: {
      variant: {
        default: "bg-secondary text-foreground h-5 px-2 text-xs",
        chip: "bg-secondary text-foreground h-6 px-2.5 text-xs",
        brand: "bg-brand-soft text-brand-text h-5 px-2 text-xs",
        solid: "bg-brand h-5 px-2 text-xs text-white",
        warning:
          "h-5 bg-[#fff4d6] px-2 text-xs text-[#a35200] dark:bg-[#2b1d00] dark:text-[#f5b74f]",
        danger:
          "h-5 bg-[#ffebeb] px-2 text-xs text-[#ca2a30] dark:bg-[#3c1618] dark:text-[#ff6166]",
        outline: "text-foreground border-border-strong h-5 border px-2 text-xs",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

function Badge({
  className,
  variant,
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "span";
  return (
    <Comp
      data-slot="badge"
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  );
}

export { Badge, badgeVariants };
