import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { type LucideIcon } from "lucide-react";
import * as React from "react";

import { Spinner } from "~/components/ui/spinner";
import { cn } from "~/lib/utils";

const buttonVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-md text-sm font-medium whitespace-nowrap transition-[background-color,color,box-shadow,opacity] outline-none select-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-60 disabled:aria-busy:opacity-100 aria-busy:bg-secondary aria-busy:text-muted-foreground aria-busy:shadow-none aria-disabled:pointer-events-none aria-disabled:opacity-60 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground hover:bg-primary/85 dark:hover:bg-primary/90",
        brand: "bg-brand text-brand-foreground hover:bg-[#0060d1]",
        outline:
          "border-border-strong bg-card text-foreground border shadow-[0_1px_1px_rgba(0,0,0,0.02)] hover:bg-secondary",
        secondary: "bg-secondary text-secondary-foreground hover:bg-accent",
        ghost: "text-foreground hover:bg-accent",
        destructive: "bg-danger text-white hover:bg-danger/90",
        link: "text-brand-text h-auto px-0 underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-3.5",
        sm: "h-8 px-2.5 text-[13px]",
        lg: "h-12 px-5 text-base",
        icon: "size-10",
        "icon-sm": "size-8",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  className,
  variant,
  size,
  asChild = false,
  isLoading = false,
  LoadingIcon,
  children,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
    isLoading?: boolean;
    LoadingIcon?: LucideIcon;
  }) {
  const classes = cn(buttonVariants({ variant, size, className }));

  if (asChild) {
    return (
      <Slot data-slot="button" className={classes} {...props}>
        {children}
      </Slot>
    );
  }

  return (
    <button
      data-slot="button"
      className={classes}
      aria-busy={isLoading || undefined}
      {...props}
      disabled={isLoading || props.disabled}
    >
      {isLoading &&
        (LoadingIcon ? (
          <LoadingIcon aria-hidden className="animate-spin" />
        ) : (
          <Spinner />
        ))}
      {children}
    </button>
  );
}

export { Button, buttonVariants };
