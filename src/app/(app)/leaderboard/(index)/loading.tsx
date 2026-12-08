import { Bone, ListSkeleton } from "~/components/skeletons";

export default function Loading() {
  return (
    <div
      role="status"
      aria-label="Loading classes"
      className="mx-auto w-full max-w-[1400px] px-4 py-5 sm:px-6 sm:py-6"
    >
      <Bone className="h-10 w-full rounded-md" />
      <Bone className="mt-6 mb-3 h-3.5 w-24" />
      <ListSkeleton columns rows={4} />
    </div>
  );
}
