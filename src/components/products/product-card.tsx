import { Product } from "@/lib/types";
import { Card, CardContent } from "../ui/card";
import { Badge } from "../ui/badge";
import Link from "next/link";

export default function ProductCard({ product }: { product: Product }) {
  return (
    <Link href={`/products/${product.id}`}>
      <Card className="group cursor-pointer transition-all duration-200 hover:shadow-lg hover:scale-[1.02] h-full">
        <CardContent className="p-3 sm:p-4 h-full flex flex-col">
          <div className="aspect-square mb-3 sm:mb-4 overflow-hidden rounded-lg bg-muted">
            <img
              src={product.image || "/placeholder.svg"}
              alt={product.title}
              className="h-full w-full object-contain transition-transform duration-200 group-hover:scale-105 p-2 sm:p-3"
            />
          </div>

          <div className="space-y-2 flex-1 flex flex-col">
            <Badge variant="secondary" className="text-xs w-fit">
              {product.category}
            </Badge>

            <h3 className="font-medium text-card-foreground line-clamp-2 leading-tight text-sm sm:text-base flex-1">
              {product.title}
            </h3>

            <div className="flex items-center justify-between pt-1">
              <span className="text-base sm:text-lg font-semibold text-primary">${product.price}</span>
              <div className="flex items-center space-x-1 text-xs sm:text-sm text-muted-foreground">
                <span>⭐</span>
                <span>{product.rating.rate}</span>
                <span className="hidden sm:inline">({product.rating.count})</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}