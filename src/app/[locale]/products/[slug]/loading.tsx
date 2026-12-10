export default function ProductLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="grid gap-10 lg:grid-cols-2">
        <div className="aspect-square animate-pulse rounded-3xl bg-surface" />
        <div className="space-y-4 py-8">
          <div className="h-6 w-32 animate-pulse rounded-lg bg-surface" />
          <div className="h-10 w-3/4 animate-pulse rounded-xl bg-surface" />
          <div className="h-24 w-full animate-pulse rounded-xl bg-surface" />
        </div>
      </div>
    </div>
  );
}
