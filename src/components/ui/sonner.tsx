"use client";

import { useTheme } from "next-themes";
import { Toaster as Sonner, type ToasterProps } from "sonner";

const Toaster = ({ ...props }: ToasterProps) => {
  const { resolvedTheme } = useTheme();

  return (
    <Sonner
      theme={(resolvedTheme ?? "system") as ToasterProps["theme"]}
      position="bottom-right"
      className="toaster group"
      toastOptions={{
        classNames: {
          toast:
            "!rounded-xl !border-border !bg-popover !text-popover-foreground !shadow-[0_16px_24px_-8px_rgba(0,0,0,0.12)] !font-sans !text-sm",
          description:
            "!text-muted-foreground !text-[13px] !whitespace-pre-line",
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
