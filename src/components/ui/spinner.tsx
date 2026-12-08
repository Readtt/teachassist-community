import { cn } from "~/lib/utils";

// The 12-bar Geist spinner used across the Vercel dashboard.
export function Spinner({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("relative inline-block size-4 shrink-0", className)}
    >
      {Array.from({ length: 12 }, (_, i) => (
        <span
          key={i}
          className="absolute top-[42%] left-[46%] h-[8%] w-[24%] rounded-full bg-current"
          style={{
            transform: `rotate(${i * 30}deg) translate(146%)`,
            animation: "spinner-fade 1.2s linear infinite",
            animationDelay: `${-1.2 + i * 0.1}s`,
          }}
        />
      ))}
    </span>
  );
}
