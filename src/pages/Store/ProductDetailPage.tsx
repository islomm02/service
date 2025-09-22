
import { useState } from "react"
import { ArrowLeft, ShoppingCart, Heart, Share2, Truck, Shield, Award, ChevronRight } from "lucide-react"
import { StarRating } from "@/components/star-rating"
import { ContactInfo } from "@/components/contact-info"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { products, reviews, shopInfo } from "@/data/sampleData"
import { Link, useParams } from "react-router-dom"
import { Header } from "@/components/Header"
import { ProductImageGallery } from "@/components/ProductImageGallery"
import { ReviewSection } from "@/components/review-section"
import { RelatedProducts } from "@/components/related-products"

export default function ProductDetailPage() {
  const params = useParams()
  const productId = params.id as string

  const [quantity, setQuantity] = useState(1)
  const [selectedVariant, _setSelectedVariant] = useState("")

  // Find the current product
  const product = products.find((p) => p.id === productId)

  // Get reviews for this product
  const productReviews = reviews.filter((r) => r.productId === productId)

  // Get related products (same category, excluding current product)
  const relatedProducts = products.filter((p) => p.category === product?.category && p.id !== productId).slice(0, 6)

  if (!product) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 py-8">
          <Card className="text-center py-12">
            <CardContent>
              <h1 className="text-2xl font-bold mb-4">Product Not Found</h1>
              <p className="text-muted-foreground mb-4">The product you're looking for doesn't exist.</p>
              <Link to="/shop">
                <Button>
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Shop
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  const discountPercentage = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0

  const handleAddToCart = () => {
    console.log("Add to cart:", { productId, quantity, selectedVariant })
    // TODO: Implement cart functionality
  }

  const handleBuyNow = () => {
    console.log("Buy now:", { productId, quantity, selectedVariant })
    // TODO: Implement buy now functionality
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-8">
          <Link to="/" className="hover:text-primary">
            Home
          </Link>
          <ChevronRight className="w-4 h-4" />
          <Link to="/shop" className="hover:text-primary">
            Shop
          </Link>
          <ChevronRight className="w-4 h-4" />
          <Link to={`/category/${product.category.toLowerCase()}`} className="hover:text-primary">
            {product.category}
          </Link>
          <ChevronRight className="w-4 h-4" />
          <span className="text-foreground">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Product Images */}
          <div className="lg:col-span-1">
            <ProductImageGallery images={product.images} productName={product.name} />
          </div>

          {/* Product Information */}
          <div className="lg:col-span-1 space-y-6">
            {/* Basic Info */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Badge variant="outline">{product.category}</Badge>
                <Badge variant="secondary">{product.brand}</Badge>
                {!product.inStock && <Badge variant="destructive">Out of Stock</Badge>}
              </div>

              <h1 className="text-3xl font-bold text-primary mb-2">{product.name}</h1>
              <p className="text-muted-foreground mb-4">{product.description}</p>

              <div className="flex items-center gap-4 mb-4">
                <StarRating rating={product.rating} size="lg" showValue reviewCount={product.reviewCount} />
              </div>

              <p className="text-sm text-muted-foreground">SKU: {product.sku}</p>
            </div>

            {/* Pricing */}
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <span className="text-3xl font-bold text-primary">${product.price}</span>
                {product.originalPrice && (
                  <>
                    <span className="text-xl text-muted-foreground line-through">${product.originalPrice}</span>
                    <Badge variant="destructive">-{discountPercentage}% OFF</Badge>
                  </>
                )}
              </div>
              <p className="text-sm text-muted-foreground">
                {product.inStock ? `${product.quantity} in stock` : "Out of stock"}
              </p>
            </div>

            {/* Quantity and Actions */}
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <label className="text-sm font-medium">Quantity:</label>
                <div className="flex items-center border border-border rounded-md">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={quantity <= 1}
                  >
                    -
                  </Button>
                  <span className="px-4 py-2 text-sm">{quantity}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setQuantity(Math.min(product.quantity, quantity + 1))}
                    disabled={quantity >= product.quantity}
                  >
                    +
                  </Button>
                </div>
              </div>

              <div className="flex gap-3">
                <Button className="flex-1" onClick={handleAddToCart} disabled={!product.inStock}>
                  <ShoppingCart className="w-4 h-4 mr-2" />
                  Add to Cart
                </Button>
                <Button variant="secondary" className="flex-1" onClick={handleBuyNow} disabled={!product.inStock}>
                  Buy Now
                </Button>
              </div>

              <div className="flex gap-2">
                <Button variant="outline" size="sm" className="flex-1 bg-transparent">
                  <Heart className="w-4 h-4 mr-2" />
                  Wishlist
                </Button>
                <Button variant="outline" size="sm" className="flex-1 bg-transparent">
                  <Share2 className="w-4 h-4 mr-2" />
                  Share
                </Button>
              </div>
            </div>

            {/* Features */}
            <div className="grid grid-cols-1 gap-3">
              <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                <Truck className="w-5 h-5 text-primary" />
                <div>
                  <p className="font-medium text-sm">Free Delivery</p>
                  <p className="text-xs text-muted-foreground">On orders over $100</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                <Shield className="w-5 h-5 text-primary" />
                <div>
                  <p className="font-medium text-sm">Warranty</p>
                  <p className="text-xs text-muted-foreground">{product.warranty}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                <Award className="w-5 h-5 text-primary" />
                <div>
                  <p className="font-medium text-sm">Quality Certified</p>
                  <p className="text-xs text-muted-foreground">{product.certifications.join(", ")}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            <ContactInfo shop={shopInfo} />
          </div>
        </div>

        {/* Product Details Tabs */}
        <div className="mt-12 space-y-8">
          {/* Specifications */}
          <Card>
            <CardHeader>
              <CardTitle>Specifications</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.entries(product.specifications).map(([key, value]) => (
                  <div key={key} className="flex justify-between py-2 border-b border-border">
                    <span className="font-medium">{key}:</span>
                    <span className="text-muted-foreground">{value}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Compatibility */}
          <Card>
            <CardHeader>
              <CardTitle>Vehicle Compatibility</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {product.compatibility.map((vehicle, index) => (
                  <div key={index} className="p-3 bg-muted rounded-lg text-center">
                    <span className="font-medium text-sm">{vehicle}</span>
                  </div>
                ))}
              </div>
              <p className="text-sm text-muted-foreground mt-4">
                * Compatibility may vary by year and model. Please verify before purchase.
              </p>
            </CardContent>
          </Card>

          {/* Reviews */}
          <ReviewSection reviews={productReviews} averageRating={product.rating} totalReviews={product.reviewCount} />

          {/* Related Products */}
          <RelatedProducts
            products={relatedProducts}
            title="Related Products"
            onAddToCart={(id) => console.log("Add to cart:", id)}
            onQuickView={(id) => console.log("Quick view:", id)}
          />
        </div>
      </main>
    </div>
  )
}
