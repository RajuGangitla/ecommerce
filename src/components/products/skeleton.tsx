import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "../ui/skeleton"


export default function ProductCardSkeleton() {
  return (
    <Card className="h-full">
      <CardContent className="p-3 sm:p-4">
        <Skeleton className="aspect-square mb-3 sm:mb-4 rounded-lg" />
        <div className="space-y-2">
          <Skeleton className="h-4 sm:h-5 w-16 sm:w-20" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
          <div className="flex items-center justify-between pt-1">
            <Skeleton className="h-5 sm:h-6 w-12 sm:w-16" />
            <Skeleton className="h-4 w-16 sm:w-20" />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}