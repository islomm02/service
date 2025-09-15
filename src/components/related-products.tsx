import { useState } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { Product } from "@/types"
import { ProductCard } from "./ProductCard"

interface RelatedProductsProps {
  products: Product[]
  title?: string
  onAddToCart?: (productId: string) => void
  onQuickView?: (productId: string) => void
}

export function RelatedProducts({
  products,
  title = "Related Products",
  onAddToCart,
  onQuickView,
}: RelatedProductsProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const itemsPerView = 3
  const maxIndex = Math.max(0, products.length - itemsPerView)

  const nextSlide = () => {
    setCurrentIndex((prev) => Math.min(prev + 1, maxIndex))
  }

  const prevSlide = () => {
    setCurrentIndex((prev) => Math.max(prev - 1, 0))
  }

  if (products.length === 0) return null

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>{title}</CardTitle>
          {products.length > itemsPerView && (
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={prevSlide} disabled={currentIndex === 0}>
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Button variant="outline" size="sm" onClick={nextSlide} disabled={currentIndex >= maxIndex}>
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-hidden">
          <div
            className="flex transition-transform duration-300 gap-4"
            style={{
              transform: `translateX(-${currentIndex * (100 / itemsPerView)}%)`,
              width: `${(products.length / itemsPerView) * 100}%`,
            }}
          >
            {products.map((product) => (
              <div key={product.id} className="flex-shrink-0" style={{ width: `${100 / products.length}%` }}>
                <ProductCard product={product} onAddToCart={onAddToCart} onQuickView={onQuickView} />
              </div>
            ))}
          </div>
        </div>

        {/* Dots indicator */}
        {products.length > itemsPerView && (
          <div className="flex justify-center gap-2 mt-4">
            {Array.from({ length: maxIndex + 1 }, (_, i) => (
              <button
                key={i}
                className={`w-2 h-2 rounded-full transition-colors ${i === currentIndex ? "bg-primary" : "bg-muted"}`}
                onClick={() => setCurrentIndex(i)}
              />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
