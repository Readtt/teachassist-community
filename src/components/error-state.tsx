"use client";

import { RotateCw, Unplug } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Button, buttonVariants } from "~/components/ui/button";

export function ErrorState({
  title = "Something went wrong",
  body = "We couldn't load this page. It's usually a hiccup talking to the database, so trying again often works.",
  digest,
  onRetry,
}: {
  title?: string;
  body?: string;
  digest?: string;
  onRetry?: () => void;
}) {
  const router = useRouter();
  const [retrying, startRetry] = useTransition();
  // reset() alone re-renders the cached server error; refresh asks the server again.
  const retry = onRetry
    ? () =>
        startRetry(() => {
          router.refresh();
          onRetry();
        })
    : undefined;

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-6 py-16 text-center">
      <span className="bg-card flex size-10 items-center justify-center rounded-full border shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
        <Unplug aria-hidden className="text-muted-foreground size-[18px]" />
      </span>
      <h1 className="mt-4 text-base font-semibold">{title}</h1>
      <p className="text-muted-foreground mt-1 max-w-sm text-[13px]">{body}</p>
      <div className="mt-5 flex gap-2">
        {retry && (
          <Button size="sm" onClick={retry} isLoading={retrying}>
            {!retrying && <RotateCw aria-hidden />} Try again
          </Button>
        )}
        <Link
          href="/"
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          Go to Overview
        </Link>
      </div>
      {digest && (
        <p className="text-subtle tabular mt-6 text-xs">Error ID: {digest}</p>
      )}
    </div>
  );
}
