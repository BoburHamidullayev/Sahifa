import { Skeleton } from "@/components/ui/misc";

export default function Loading() {
  return (
    <div className="container-page grid gap-12 pt-14 lg:grid-cols-2">
      <Skeleton className="aspect-[4/5] rounded-[28px]" />
      <div className="space-y-4">
        <Skeleton className="h-5 w-32" />
        <Skeleton className="h-14 w-3/4" />
        <Skeleton className="h-5 w-40" />
        <Skeleton className="mt-8 h-10 w-48" />
        <Skeleton className="h-28" />
        <Skeleton className="h-12" />
      </div>
    </div>
  );
}
