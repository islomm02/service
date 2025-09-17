import { Header } from "@/components/Header";
import Footer from "@/module/footer";
import { useMemo, useState } from "react";
import type { FilterOptions } from "@/types";
import { products, categories, shopInfo } from "@/data/sampleData";
import { Badge } from "@/components/ui/badge";
import { CategoryFilter } from "@/components/category-filter";
import { Button } from "@/components/ui/button";
import { Grid3x3, LayoutList, Settings2 } from "lucide-react";
import { ContactInfo } from "@/components/contact-info";
import { PaymentMethods } from "@/components/PaymentMethods";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ProductCard } from "@/components/ProductCard";

export const Store = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [sortBy, setSortBy] = useState("name");
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<FilterOptions>({
    categories: [],
    brands: [],
    priceRange: [0, 1000],
    rating: 0,
    inStock: false,
  });

  // Get unique brands from products
  const brands = useMemo(() => {
    return Array.from(new Set(products.map((p) => p.brand))).sort();
  }, []);

  // Filter and search products
  const filteredProducts = useMemo(() => {
    let filtered = products;

    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(
        (product) =>
          product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          product.description
            .toLowerCase()
            .includes(searchQuery.toLowerCase()) ||
          product.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
          product.category.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Category filter
    if (filters.categories.length > 0) {
      filtered = filtered.filter((product) =>
        filters.categories.some((catId) => {
          const category = categories.find((c) => c.id === catId);
          return category?.name === product.category;
        })
      );
    }

    // Brand filter
    if (filters.brands.length > 0) {
      filtered = filtered.filter((product) =>
        filters.brands.includes(product.brand)
      );
    }

    // Price filter
    filtered = filtered.filter(
      (product) =>
        product.price >= filters.priceRange[0] &&
        product.price <= filters.priceRange[1]
    );

    // Rating filter
    if (filters.rating > 0) {
      filtered = filtered.filter((product) => product.rating >= filters.rating);
    }

    // In stock filter
    if (filters.inStock) {
      filtered = filtered.filter((product) => product.inStock);
    }

    // Sort products
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "price-low":
          return a.price - b.price;
        case "price-high":
          return b.price - a.price;
        case "rating":
          return b.rating - a.rating;
        case "name":
        default:
          return a.name.localeCompare(b.name);
      }
    });

    return filtered;
  }, [searchQuery, filters, sortBy]);

  const handleAddToCart = (productId: string) => {
    console.log("Add to cart:", productId);
    // TODO: Implement cart functionality
  };

  const handleQuickView = (productId: string) => {
    console.log("Quick view:", productId);
    // TODO: Implement quick view modal
  };

  return (
    <div className="min-h-screen pb-20">
      <Header onSearch={setSearchQuery}></Header>
      <main className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <section className="mb-12 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-primary mb-4">
            AvtoServis Online
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
           Avtomobil qismlari va xizmatlari bo'yicha ishonchli hamkoringiz. Sifat kafolatlangan, narxlar sizga yoqadi.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            {categories.slice(0, 4).map((category) => (
              <Badge
                key={category.id}
                variant="outline"
                className="px-4 py-2 text-sm">
                {category.name} ({category.productCount})
              </Badge>
            ))}
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar - Filters */}
          <aside
            className={`lg:col-span-1 ${
              showFilters ? "block" : "hidden lg:block"
            }`}>
            <div className="space-y-6 mt-16">
              <CategoryFilter
                categories={categories}
                brands={brands}
                filters={filters}
                onFiltersChange={setFilters}
              />
            </div>
          </aside>

          {/* Main Content */}
          <main className="lg:col-span-3">
            {/* Toolbar */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
              <div className="flex items-center gap-4">
                <Button
                  variant="outline"
                  size="sm"
                  className="lg:hidden bg-transparent"
                  onClick={() => setShowFilters(!showFilters)}>
                  <Settings2 className="w-4 h-4 mr-2" />
                  Filters
                </Button>
{/* this showing filter numbers */}
                {/* <p className="text-sm text-muted-foreground">
                  Showing {filteredProducts.length} of {products.length}{" "}
                  products
                  {searchQuery && <span> for "{searchQuery}"</span>}
                </p> */}
              </div>

              <div className="flex items-center gap-2">
                {/* Sort dropdown */}
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-3 py-2 border border-border rounded-md text-sm bg-background">
                  <option value="name">Sort by Name</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="rating">Highest Rated</option>
                </select>

                {/* View mode toggle */}
                <div className="flex border border-border rounded-md">
                  <Button
                    variant={viewMode === "grid" ? "default" : "ghost"}
                    size="sm"
                    className="rounded-r-none"
                    onClick={() => setViewMode("grid")}>
                    <Grid3x3 className="w-4 h-4" />
                  </Button>
                  <Button
                    variant={viewMode === "list" ? "default" : "ghost"}
                    size="sm"
                    className="rounded-l-none"
                    onClick={() => setViewMode("list")}>
                    <LayoutList className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>

            {/* Products Grid */}
            {filteredProducts.length > 0 ? (
              <div
                className={`grid gap-6 ${
                  viewMode === "grid"
                    ? "grid-cols-1 sm:grid-cols-2 xl:grid-cols-3"
                    : "grid-cols-1"
                }`}>
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onAddToCart={handleAddToCart}
                    onQuickView={handleQuickView}
                  />
                ))}
              </div>
            ) : (
              <Card className="text-center py-12">
                <CardContent>
                  <h3 className="text-lg font-semibold mb-2">
                    No products found
                  </h3>
                  <p className="text-muted-foreground mb-4">
                    Try adjusting your search or filter criteria
                  </p>
                  <Button
                    onClick={() => {
                      setSearchQuery("");
                      setFilters({
                        categories: [],
                        brands: [],
                        priceRange: [0, 1000],
                        rating: 0,
                        inStock: false,
                      });
                    }}>
                    Clear all filters
                  </Button>
                </CardContent>
              </Card>
            )}
          </main>
        </div>
      </main>
      <div className="container flex flex-col md:flex-row gap-8 mx-auto px-4 py-8 md:py-12 justify-center">
        <div className="w-full md:w-1/2">
          <ContactInfo shop={shopInfo} showMap />
        </div>
        <div className="w-full md:w-1/2">
          <PaymentMethods methods={shopInfo.paymentMethods} />
          {/* Features Section */}
          <section className="mt-16 grid grid-cols-2 gap-8">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  🚚 Free Delivery
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Free delivery on orders over $100. Fast and reliable shipping
                  across Uzbekistan.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  🔧 Expert Installation
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Professional installation services available. Our certified
                  technicians ensure perfect fit.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  ✅ Quality Guarantee
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  All products come with manufacturer warranty. 30-day return
                  policy on all items.
                </p>
              </CardContent>
            </Card>
          </section>
        </div>
      </div>

      <Footer />
    </div>
  );
};
