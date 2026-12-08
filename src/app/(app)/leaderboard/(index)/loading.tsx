import { Bone, ListSkeleton } from "~/components/skeletons";

export default function Loading() {
  return (
    <div
      role="status"
      aria-label="Loading classes"
      className="mx-auto w-full max-w-[1400px] px-4 py-5 sm:px-6 sm:py-6"
    >
      <Bone className="h-10 w-full rounded-md" />
      <div className="mt-6 mb-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <Bone className="h-3.5 w-24" />
        <Bone className="w-full max-w-72" />
      </div>
      <ListSkeleton columns rows={4} />
    </div>
  );
}
