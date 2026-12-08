import { Bone, ListSkeleton } from "~/components/skeletons";

export default function Loading() {
  return (
    <div
      role="status"
      aria-label="Loading classes"
      className="mx-auto w-full max-w-[1400px] px-4 py-5 *:max-w-5xl sm:px-6 sm:py-6"
    >
      <Bone className="h-10 w-full rounded-md" />
      {/* Same line boxes as the "Your classes" heading and note, so the list starts at the same y. */}
      <div className="mt-6 mb-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <span className="flex h-5 items-center">
          <Bone className="h-3.5 w-24" />
        </span>
        <span className="flex h-5 w-full max-w-72 items-center">
          <Bone className="w-full" />
        </span>
      </div>
      <ListSkeleton columns rows={4} />
    </div>
  );
}
