import { Bone, ListSkeleton } from "~/components/skeletons";

export default function Loading() {
  return (
    <div
      role="status"
      aria-label="Loading updates"
      className="mx-auto w-full max-w-[1400px] px-4 py-5 sm:px-6 sm:py-6"
    >
      <Bone className="mb-3 h-3.5 w-28" />
      <ListSkeleton rows={4} />
    </div>
  );
}
