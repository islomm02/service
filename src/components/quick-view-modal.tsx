import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StarRating } from "@/components/star-rating";
import { ShoppingCart, Heart, Eye } from "lucide-react";
import type { Product } from "@/types";

interface QuickViewModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
  className?: string;
}

export function QuickViewModal({
  product,
  isOpen,
  onClose,
}: QuickViewModalProps) {
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);

  if (!product) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-h-[90vh] overflow-y-auto max-w-3xl w-full">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-automotive-blue-900">
            {product.name}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Product Images */}
          <div className="space-y-4">
            <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden">
              <img
                src={product.images[selectedImage] || "/placeholder.svg"}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex gap-2 overflow-x-auto">
              {product.images.map((image, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedImage(index)}
                  className={`flex-shrink-0 w-16 h-16 rounded-md overflow-hidden border-2 ${
                    selectedImage === index
                      ? "border-automotive-orange-500"
                      : "border-gray-200"
                  }`}>
                  <img
                    src={image || "/placeholder.svg"}
                    alt={`${product.name} ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Product Info */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Badge variant="secondary">{product.category}</Badge>
              <Badge variant="outline">SKU: {product.sku}</Badge>
            </div>

            <div className="flex items-center gap-2">
              <StarRating rating={product.rating} />
              <span className="text-sm text-gray-600">
                ({product.reviews} reviews)
              </span>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2">
                {product.originalPrice && (
                  <span className="text-lg text-gray-500 line-through">
                    ${product.originalPrice}
                  </span>
                )}
                <span className="text-2xl font-bold text-automotive-orange-500">
                  ${product.price}
                </span>
                {product.originalPrice && (
                  <Badge variant="destructive" className="text-xs">
                    {Math.round(
                      (1 - product.price / product.originalPrice) * 100
                    )}
                    % OFF
                  </Badge>
                )}
              </div>
            </div>

            <p className="text-gray-700">{product.description}</p>

            {/* Specifications */}
            <div className="space-y-2">
              <h4 className="font-semibold">Key Specifications:</h4>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>
                  Brand: <span className="font-medium">{product.brand}</span>
                </div>
                <div>
                  Stock:{" "}
                  <span className="font-medium">{product.stock} units</span>
                </div>
                <div>
                  Warranty:{" "}
                  <span className="font-medium">{product.warranty}</span>
                </div>
                <div>
                  Compatibility:{" "}
                  <span className="font-medium">{product.compatibility}</span>
                </div>
              </div>
            </div>

            {/* Quantity and Actions */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <label className="text-sm font-medium">Quantity:</label>
                <div className="flex items-center border rounded-md">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-3 py-1 hover:bg-gray-100">
                    -
                  </button>
                  <span className="px-3 py-1 border-x">{quantity}</span>
                  <button
                    onClick={() =>
                      setQuantity(Math.min(product.stock, quantity + 1))
                    }
                    className="px-3 py-1 hover:bg-gray-100">
                    +
                  </button>
                </div>
              </div>

              <div className="flex gap-2">
                <Button className="flex-1 bg-orange-500 hover:bg-orange-600 text-white">
                  <ShoppingCart className="w-4 h-4 mr-2" />
                  Add to Cart
                </Button>
                <Button variant="outline" size="icon">
                  <Heart className="w-4 h-4" />
                </Button>
              </div>

              <Button
                variant="outline"
                className="w-full bg-transparent"
                onClick={() => {
                  onClose();
                  // Navigate to product detail page
                  window.location.href = `/product/${product.id}`;
                }}>
                <Eye className="w-4 h-4 mr-2" />
                View Full Details
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
