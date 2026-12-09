import { Bone } from "~/components/skeletons";

export default function Loading() {
  return (
    <div
      role="status"
      aria-label="Loading updates"
      className="mx-auto w-full max-w-[1400px] px-4 py-5 *:max-w-3xl sm:px-6 sm:py-6"
    >
      <span className="mb-2 flex h-6 items-center">
        <Bone className="h-4 w-32" />
      </span>
      <div className="flex flex-col">
        {Array.from({ length: 4 }, (_, i) => (
          <div
            key={i}
            className="grid grid-cols-[24px_minmax(0,1fr)_auto] items-start gap-x-3 py-2"
          >
            <Bone className="-my-0.5 size-6 rounded-full" />
            <span className="flex h-5 items-center">
              <Bone className="w-40" />
            </span>
            <span className="flex h-5 items-center">
              <Bone className="w-10" />
            </span>
            <span className="col-span-2 col-start-2 mt-0.5 flex h-5 max-w-[640px] items-center">
              <Bone className="w-full" />
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
