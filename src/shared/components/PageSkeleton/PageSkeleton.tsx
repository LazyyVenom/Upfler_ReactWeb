function PageSkeleton() {
  return (
    <div className="w-full h-full min-h-dvh flex items-center justify-center bg-ui-base">
      <span className="text-sm text-ui-text-faded animate-pulse">Loading…</span>
    </div>
  );
}

export default PageSkeleton;
