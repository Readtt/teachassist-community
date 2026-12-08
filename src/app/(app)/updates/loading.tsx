import { Bone } from "~/components/skeletons";

export default function Loading() {
  return (
    <div
      role="status"
      aria-label="Loading updates"
      className="mx-auto w-full max-w-[1400px] px-4 py-5 sm:px-6 sm:py-6"
    >
      <Bone className="mb-3 h-3.5 w-28" />
      <div className="flex flex-col">
        {Array.from({ length: 4 }, (_, i) => (
          <div
            key={i}
            className="grid grid-cols-[24px_minmax(0,1fr)_auto] items-center gap-x-3 py-2.5"
          >
            <Bone className="size-6 rounded-full" />
            <Bone className="w-2/3" />
            <Bone className="w-10" />
          </div>
        ))}
      </div>
    </div>
  );
}
