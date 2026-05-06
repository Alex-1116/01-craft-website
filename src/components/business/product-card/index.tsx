import Link from "next/link"
import { ImageWithFallback } from "@/components/basics/image-with-fallback"
import { Card, CardContent } from "@/components/ui/card"
import { AspectRatio } from "@/components/ui/aspect-ratio"

interface ProductCardProps {
  id: string
  name: string
  images: string
  price: number
  originalPrice: number | null
  sales?: number
}

export function ProductCard({
  id,
  name,
  images,
  price,
  originalPrice,
  sales = 0,
}: ProductCardProps) {
  const imageUrl = JSON.parse(images)[0] || ""

  return (
    <Link href={`/products/${id}`}>
      <Card className="overflow-hidden transition-all hover:shadow-lg border-border/50 bg-card group h-full">
        <CardContent className="p-0 flex flex-col h-full">
          <AspectRatio ratio={1}>
            <div className="relative h-full w-full bg-muted">
              {imageUrl && (
                <ImageWithFallback
                  src={imageUrl}
                  alt={name}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                  sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
                />
              )}
            </div>
          </AspectRatio>
          <div className="p-4 flex-grow flex flex-col justify-between">
            <h3 className="text-sm font-medium line-clamp-2 mb-2 group-hover:text-primary transition-colors">
              {name}
            </h3>
            <div className="flex items-baseline justify-between mt-auto">
              <div className="flex items-baseline gap-2">
                <span className="text-lg font-bold text-primary">¥{price}</span>
                {originalPrice && originalPrice > price && (
                  <span className="text-xs text-muted-foreground line-through">
                    ¥{originalPrice}
                  </span>
                )}
              </div>
              <span className="text-xs text-muted-foreground">已售 {sales}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}
