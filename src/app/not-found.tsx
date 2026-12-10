import Link from "next/link";
import { LogoMark } from "~/components/brand";
import { buttonVariants } from "~/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center px-6 text-center">
      <LogoMark className="size-8" />
      <h1 className="mt-6 text-2xl font-semibold tracking-tight">
        Page not found
      </h1>
      <p className="text-muted-foreground mt-1 text-sm">
        That link doesn&apos;t go anywhere. It may have moved.
      </p>
      <Link href="/" className={buttonVariants({ className: "mt-6" })}>
        Back to TA Community
      </Link>
    </main>
  );
}
