import { useState } from "react"
import { ShoppingCart, Eye, Heart } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import type { Product } from "@/types"
import { Link } from "react-router-dom"
import { StarRating } from "./star-rating"
import { QuickViewModal } from "./quick-view-modal"

interface ProductCardProps {
  product: Product
  onAddToCart?: (productId: string) => void
  onQuickView?: (productId: string) => void
}

export function ProductCard({ product, onAddToCart, onQuickView }: ProductCardProps) {
  const [isHovered, setIsHovered] = useState(false)
  const [imageError, setImageError] = useState(false)
  const [showQuickView, setShowQuickView] = useState(false)

  const discountPercentage = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0

  const handleQuickView = () => {
    setShowQuickView(true)
    onQuickView?.(product.id)
  }

  return (
    <>
    
      <Card
        className="group relative overflow-hidden transition-all duration-300 hover:shadow-lg"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <CardContent className="p-0">
          {/* Image container */}
          <div className="relative aspect-square overflow-hidden bg-muted">
            <img
              src={imageError ? "/placeholder.svg?height=300&width=300" : product.images[0]}
              alt={product.name}
              
              className="object-cover transition-transform duration-300 group-hover:scale-105"
              onError={() => setImageError(true)}
            />

            {/* Badges */}
            <div className="absolute top-2 left-2 flex flex-col gap-1">
              {discountPercentage > 0 && (
                <Badge variant="destructive" className="text-xs">
                  -{discountPercentage}%
                </Badge>
              )}
              {!product.inStock && (
                <Badge variant="secondary" className="text-xs">
                  Out of Stock
                </Badge>
              )}
            </div>

            {/* Wishlist button */}
            <Button
              variant="ghost"
              size="sm"
              className="absolute top-2 right-2 w-8 h-8 p-0 bg-background/80 hover:bg-background"
            >
              <Heart className="w-4 h-4" />
            </Button>

            {/* Quick actions overlay */}
            <div
              className={`absolute inset-x-2 bottom-2 flex gap-2 transition-all duration-300 ${
                isHovered ? "translate-y-0 opacity-100" : "translate-y-full opacity-0"
              }`}
            >
              <Button variant="secondary" size="sm" className="flex-1" onClick={handleQuickView}>
                <Eye className="w-4 h-4 mr-1" />
                Quick View
              </Button>
              <Button
                size="sm"
                className="flex-1"
                disabled={!product.inStock}
                onClick={() => onAddToCart?.(product.id)}
              >
                <ShoppingCart className="w-4 h-4 mr-1" />
                Add to Cart
              </Button>
            </div>
          </div>

          {/* Product info */}
          <div className="p-4">
            <div className="mb-2">
              <p className="text-xs text-muted-foreground uppercase tracking-wide">{product.brand}</p>
              <Link to={`/product/${product.id}`}>
                <h3 className="font-semibold text-sm line-clamp-2 hover:text-primary transition-colors">
                  {product.name}
                </h3>
              </Link>
            </div>

            <p className="text-xs text-muted-foreground line-clamp-2 mb-3">{product.shortDescription}</p>

            <div className="flex items-center justify-between mb-3">
              <StarRating rating={product.rating} size="sm" showValue reviewCount={product.reviewCount} />
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="font-bold text-lg">${product.price}</span>
                {product.originalPrice && (
                  <span className="text-sm text-muted-foreground line-through">${product.originalPrice}</span>
                )}
              </div>
              <Badge variant="outline" className="text-xs">
                {product.category}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      <QuickViewModal product={product} isOpen={showQuickView} onClose={() => setShowQuickView(false)} />
    </>
  )
}
