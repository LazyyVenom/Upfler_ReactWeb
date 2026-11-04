import { SkeletonList } from "./Skeleton";

function PageSkeleton() {
  return (
    <div className="w-full h-full min-h-dvh flex items-start justify-center bg-ui-base p-6">
      <div className="w-full max-w-xl">
        <SkeletonList count={4} />
      </div>
    </div>
  );
}

export default PageSkeleton;
