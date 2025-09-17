import type React from "react"

import { useState } from "react"
import { Search, Menu, X, ShoppingCart, User } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Link } from "react-router-dom"
import { CartSidebar } from "@/components/CartSidebar" // CartSidebar import qilish
import { useCart } from "@/contexts/CartContext"

interface HeaderProps {
  onSearch?: (query: string) => void
}

export function Header({ onSearch }: HeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const { itemCount } = useCart() // Cart ma'lumotlarini olish

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    onSearch?.(searchQuery)
  }

  return (
    <header className="bg-background border-b border-border sticky top-0 z-50">
      <div className="container mx-auto px-4">
        {/* Top bar */}
        <div className="flex items-center justify-between py-2 text-sm text-muted-foreground border-b border-border">
          <div className="flex items-center gap-4">
            <span>📞 +998 90 123 45 67</span>
            <span>📧 info@avtoservis.uz</span>
          </div>
          <div className="hidden md:flex items-center gap-4">
            <span>Mon-Sat: 9:00-19:00</span>
            <Button variant="ghost" size="sm">
              <User className="w-4 h-4 mr-2" />
              Account
            </Button>
          </div>
        </div>

        {/* Main header */}
        <div className="flex items-center justify-between py-4">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-lg">AS</span>
            </div>
            <div>
              <h1 className="text-xl font-bold text-primary">AvtoServis</h1>
              <p className="text-xs text-muted-foreground">Online</p>
            </div>
          </Link>

          {/* Search bar */}
          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-md mx-8">
            <div className="relative w-full">
              <Input
                type="text"
                placeholder="Search for parts, oil, batteries..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pr-10"
              />
              <Button type="submit" size="sm" className="absolute right-1 top-1 h-8 w-8 p-0">
                <Search className="w-4 h-4" />
              </Button>
            </div>
          </form>

          {/* Actions */}
          <div className="flex items-center gap-2">
            {/* Desktop Cart Button - CartSidebar bilan */}
            <CartSidebar>
              <Button variant="ghost" size="sm" className="hidden md:flex relative">
                <ShoppingCart className="w-4 h-4 mr-2" />
                Cart ({itemCount})
                {itemCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-primary text-primary-foreground text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {itemCount > 9 ? '9+' : itemCount}
                  </span>
                )}
              </Button>
            </CartSidebar>

            {/* Mobile menu button */}
            <Button variant="ghost" size="sm" className="md:hidden" onClick={() => setIsMenuOpen(!isMenuOpen)}>
              {isMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
          </div>
        </div>

        {/* Navigation */}
        <nav className={`${isMenuOpen ? "block" : "hidden"} md:block pb-4`}>
          <ul className="flex flex-col md:flex-row gap-2 md:gap-6">
            <li>
              <Link to="/" className="block py-2 hover:text-primary transition-colors">
                Home
              </Link>
            </li>
            <li>
              <Link to="/store" className="block py-2 hover:text-primary transition-colors">
                Store
              </Link>
            </li>
            <li>
              <Link to="/services" className="block py-2 hover:text-primary transition-colors">
                Services
              </Link>
            </li>
            <li>
              <Link to="/categories/spare-parts" className="block py-2 hover:text-primary transition-colors">
                Spare Parts
              </Link>
            </li>
            <li>
              <Link to="/categories/oil" className="block py-2 hover:text-primary transition-colors">
                Oil
              </Link>
            </li>
            <li>
              <Link to="/categories/batteries" className="block py-2 hover:text-primary transition-colors">
                Batteries
              </Link>
            </li>
            <li>
              <Link to="/categories/tires" className="block py-2 hover:text-primary transition-colors">
                Tires
              </Link>
            </li>
            <li>
              <Link to="/contact" className="block py-2 hover:text-primary transition-colors">
                Contact
              </Link>
            </li>
          </ul>

          {/* Mobile Cart Button */}
          <div className="md:hidden mt-4 pt-4 border-t border-border">
            <CartSidebar>
              <Button variant="outline" size="sm" className="w-full relative">
                <ShoppingCart className="w-4 h-4 mr-2" />
                Cart ({itemCount})
                {itemCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-primary text-primary-foreground text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {itemCount > 9 ? '9+' : itemCount}
                  </span>
                )}
              </Button>
            </CartSidebar>
          </div>
        </nav>

        {/* Mobile search */}
        <form onSubmit={handleSearch} className={`${isMenuOpen ? "block" : "hidden"} md:hidden pb-4`}>
          <div className="relative">
            <Input
              type="text"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pr-10"
            />
            <Button type="submit" size="sm" className="absolute right-1 top-1 h-8 w-8 p-0">
              <Search className="w-4 h-4" />
            </Button>
          </div>
        </form>
      </div>
    </header>
  )
}