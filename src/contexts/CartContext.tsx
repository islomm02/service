import { toast } from "@/hooks/UseToast"
import { createContext, useContext, useState, type ReactNode } from "react"

interface CartItem {
  id: string
  name: string
  price: number
  originalPrice?: number
  quantity: number
  image: string
  brand: string
  category: string
  inStock: boolean
}

interface CartContextType {
  items: CartItem[]
  itemCount: number
  subtotal: number
  addItem: (productId: string) => void
  removeItem: (productId: string) => void
  updateQuantity: (productId: string, quantity: number) => void
  clearCart: () => void
}

const CartContext = createContext<CartContextType | undefined>(undefined)

export function useCart() {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error("useCart must be used within a CartProvider")
  }
  return context
}

interface CartProviderProps {
  children: ReactNode
}

export function CartProvider({ children }: CartProviderProps) {
  const [items, setItems] = useState<CartItem[]>([])

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0)
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0)

  const addItem = (productId: string) => {
    // Mock product data - in a real app, this would come from an API or product context
    const mockProducts = [
      {
        id: "1",
        name: "Premium Engine Oil 5W-30 Synthetic",
        price: 45.99,
        originalPrice: 52.99,
        image: "/engine-oil-bottle.jpg",
        brand: "Mobil 1",
        category: "Engine Oil",
        inStock: true,
      },
      {
        id: "2",
        name: "High Performance Brake Pads Set",
        price: 89.99,
        image: "/brake-pads-close-up.png",
        brand: "Brembo",
        category: "Brake Parts",
        inStock: true,
      },
      {
        id: "3",
        name: "Car Battery 12V 70Ah",
        price: 129.99,
        originalPrice: 149.99,
        image: "/placeholder.svg?height=300&width=300",
        brand: "Bosch",
        category: "Electrical",
        inStock: true,
      },
      {
        id: "4",
        name: "Air Filter High Flow",
        price: 24.99,
        image: "/placeholder.svg?height=300&width=300",
        brand: "K&N",
        category: "Filters",
        inStock: true,
      },
      {
        id: "5",
        name: "Spark Plugs Set of 4",
        price: 32.99,
        originalPrice: 39.99,
        image: "/placeholder.svg?height=300&width=300",
        brand: "NGK",
        category: "Ignition",
        inStock: true,
      },
    ]

    const product = mockProducts.find((p) => p.id === productId)
    if (!product) {
      toast({
        title: "Product not found",
        description: "The product you're trying to add doesn't exist.",
        variant: "destructive",
      })
      return
    }

    if (!product.inStock) {
      toast({
        title: "Out of stock",
        description: "This product is currently out of stock.",
        variant: "destructive",
      })
      return
    }

    setItems((currentItems) => {
      const existingItem = currentItems.find((item) => item.id === productId)

      if (existingItem) {
        // Update quantity if item already exists
        const updatedItems = currentItems.map((item) =>
          item.id === productId ? { ...item, quantity: item.quantity + 1 } : item,
        )

        toast({
          title: "Quantity updated",
          description: `${product.name} quantity increased to ${existingItem.quantity + 1}`,
          variant: "success"
        })

        return updatedItems
      } else {
        // Add new item
        const newItem: CartItem = {
          id: product.id,
          name: product.name,
          price: product.price,
          originalPrice: product.originalPrice,
          quantity: 1,
          image: product.image,
          brand: product.brand,
          category: product.category,
          inStock: product.inStock,
        }

        toast({
          title: "Added to cart",
          description: `${product.name} has been added to your cart.`,
          variant: "success"
        })

        return [...currentItems, newItem]
      }
    })
  }

  const removeItem = (productId: string) => {
    setItems((currentItems) => {
      const item = currentItems.find((item) => item.id === productId)
      if (item) {
        toast({
          title: "Removed from cart",
          description: `${item.name} has been removed from your cart.`,
        })
      }
      return currentItems.filter((item) => item.id !== productId)
    })
  }

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity < 1) {
      removeItem(productId)
      return
    }

    setItems((currentItems) => currentItems.map((item) => (item.id === productId ? { ...item, quantity } : item)))
  }

  const clearCart = () => {
    setItems([])
    toast({
      title: "Cart cleared",
      description: "All items have been removed from your cart.",
    })
  }

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        subtotal,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}