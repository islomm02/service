import { useState } from "react"
import { ChevronDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import type { Category, FilterOptions } from "@/types"
import { Slider } from "@/components/ui/slider"

interface CategoryFilterProps {
  categories: Category[]
  brands: string[]
  filters: FilterOptions
  onFiltersChange: (filters: FilterOptions) => void
}

export function CategoryFilter({ categories, brands, filters, onFiltersChange }: CategoryFilterProps) {
  const [expandedSections, setExpandedSections] = useState({
    categories: true,
    brands: true,
    price: true,
    rating: true,
  })

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }))
  }

  const handleCategoryChange = (categoryId: string, checked: boolean) => {
    const newCategories = checked
      ? [...filters.categories, categoryId]
      : filters.categories.filter((id) => id !== categoryId)

    onFiltersChange({
      ...filters,
      categories: newCategories,
    })
  }

  const handleBrandChange = (brand: string, checked: boolean) => {
    const newBrands = checked ? [...filters.brands, brand] : filters.brands.filter((b) => b !== brand)

    onFiltersChange({
      ...filters,
      brands: newBrands,
    })
  }

  const handlePriceChange = (value: number[]) => {
    onFiltersChange({
      ...filters,
      priceRange: [value[0], value[1]],
    })
  }

  const handleRatingChange = (rating: number) => {
    onFiltersChange({
      ...filters,
      rating,
    })
  }

  const clearFilters = () => {
    onFiltersChange({
      categories: [],
      brands: [],
      priceRange: [0, 1000],
      rating: 0,
      inStock: false,
    })
  }

  const activeFiltersCount =
    filters.categories.length + filters.brands.length + (filters.rating > 0 ? 1 : 0) + (filters.inStock ? 1 : 0)

  return (
    <Card className="sticky top-24">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">Filters</CardTitle>
          {activeFiltersCount > 0 && (
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="text-xs">
                {activeFiltersCount} active
              </Badge>
              <Button variant="ghost" size="sm" onClick={clearFilters}>
                Clear all
              </Button>
            </div>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Categories */}
        <div>
          <Button
            variant="ghost"
            className="w-full justify-between p-0 h-auto font-semibold"
            onClick={() => toggleSection("categories")}
          >
            Categories
            <ChevronDown
              className={`w-4 h-4 transition-transform ${expandedSections.categories ? "rotate-180" : ""}`}
            />
          </Button>

          {expandedSections.categories && (
            <div className="mt-3 space-y-2">
              {categories.map((category) => (
                <div key={category.id} className="flex items-center space-x-2">
                  <Checkbox
                    id={`category-${category.id}`}
                    checked={filters.categories.includes(category.id)}
                    onCheckedChange={(checked) => handleCategoryChange(category.id, checked as boolean)}
                  />
                  <label
                    htmlFor={`category-${category.id}`}
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer flex-1"
                  >
                    {category.name}
                  </label>
                  <span className="text-xs text-muted-foreground">({category.productCount})</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Brands */}
        <div>
          <Button
            variant="ghost"
            className="w-full justify-between p-0 h-auto font-semibold"
            onClick={() => toggleSection("brands")}
          >
            Brands
            <ChevronDown className={`w-4 h-4 transition-transform ${expandedSections.brands ? "rotate-180" : ""}`} />
          </Button>

          {expandedSections.brands && (
            <div className="mt-3 space-y-2">
              {brands.map((brand) => (
                <div key={brand} className="flex items-center space-x-2">
                  <Checkbox
                    id={`brand-${brand}`}
                    checked={filters.brands.includes(brand)}
                    onCheckedChange={(checked) => handleBrandChange(brand, checked as boolean)}
                  />
                  <label
                    htmlFor={`brand-${brand}`}
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                  >
                    {brand}
                  </label>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Price Range */}
        <div>
          <Button
            variant="ghost"
            className="w-full justify-between p-0 h-auto font-semibold"
            onClick={() => toggleSection("price")}
          >
            Price Range
            <ChevronDown className={`w-4 h-4 transition-transform ${expandedSections.price ? "rotate-180" : ""}`} />
          </Button>

          {expandedSections.price && (
            <div className="mt-3 space-y-3">
                {/* narxlar malumotlar bilan ishlash edi */}
              <Slider
                value={filters.priceRange}
                onValueChange={handlePriceChange}
                max={1000}
                min={0}
                step={10}
                className="w-full"
              />
              <div className="flex items-center justify-between text-sm text-muted-foreground">
                <span>${filters.priceRange[0]}</span>
                <span>${filters.priceRange[1]}</span>
              </div>
            </div>
          )}
        </div>

        {/* Rating */}
        <div>
          <Button
            variant="ghost"
            className="w-full justify-between p-0 h-auto font-semibold"
            onClick={() => toggleSection("rating")}
          >
            Minimum Rating
            <ChevronDown className={`w-4 h-4 transition-transform ${expandedSections.rating ? "rotate-180" : ""}`} />
          </Button>

          {expandedSections.rating && (
            <div className="mt-3 space-y-2">
              {[4, 3, 2, 1].map((rating) => (
                <div key={rating} className="flex items-center space-x-2">
                  <Checkbox
                    id={`rating-${rating}`}
                    checked={filters.rating === rating}
                    onCheckedChange={() => handleRatingChange(filters.rating === rating ? 0 : rating)}
                  />
                  <label
                    htmlFor={`rating-${rating}`}
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                  >
                    {rating}+ stars
                  </label>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* In Stock */}
        <div className="flex items-center space-x-2">
          <Checkbox
            id="in-stock"
            checked={filters.inStock}
            onCheckedChange={(checked) => onFiltersChange({ ...filters, inStock: checked as boolean })}
          />
          <label
            htmlFor="in-stock"
            className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
          >
            In Stock Only
          </label>
        </div>
      </CardContent>
    </Card>
  )
}
