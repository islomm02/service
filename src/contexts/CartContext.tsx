"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import {
  getCurrentUser,
  getCartItemsClient,
  addToCart,
  removeFromCart,
  updateCartItem,
  clearCartMock,
  type MockCartItem,
} from "@/lib/mock-database"
import { useToast } from "@/hooks/UseToast"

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
  isLoading: boolean
  addItem: (productId: string) => Promise<void>
  removeItem: (itemId: string) => Promise<void>
  updateQuantity: (itemId: string, quantity: number) => Promise<void>
  clearCart: () => void
  refreshCart: () => Promise<void>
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

function mapMockCartItemToCartItem(mockItem: MockCartItem): CartItem {
  return {
    id: mockItem.id,
    name: mockItem.product?.name || "Unknown Product",
    price: Number(mockItem.product?.price) || 0,
    quantity: mockItem.quantity,
    image: mockItem.product?.image_url || "/placeholder.svg?height=300&width=300",
    brand: mockItem.product?.brand || "Unknown Brand",
    category: mockItem.product?.categories?.name || "Unknown Category",
    inStock: mockItem.product?.in_stock || false,
  }
}

export function CartProvider({ children }: CartProviderProps) {
  const [items, setItems] = useState<CartItem[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [_user, setUser] = useState<any>(null)
  const { toast } = useToast()

  useEffect(() => {
    const checkUser = async () => {
      const currentUser = await getCurrentUser()
      setUser(currentUser)
      if (currentUser) {
        refreshCart()
      }
    }
    checkUser()
  }, [])

  const refreshCart = async () => {
    setIsLoading(true)
    try {
      const mockItems = await getCartItemsClient()
      const cartItems = mockItems.map(mapMockCartItemToCartItem)
      setItems(cartItems)
    } catch (error) {
      console.error("Error refreshing cart:", error)
      toast({
        title: "Error loading cart",
        description: "Failed to load your cart items. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0)
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0)

  const addItem = async (productId: string) => {
    const currentUser = await getCurrentUser()
    if (!currentUser) {
      toast({
        title: "Authentication required",
        description: "Please sign in to add items to your cart.",
        variant: "destructive",
      })
      return
    }

    setIsLoading(true)
    try {
      await addToCart(productId, 1)
      await refreshCart()

      const product = items.find((item) => item.id === productId)
      toast({
        title: "Added to cart",
        description: product ? `${product.name} has been added to your cart.` : "Item added to cart.",
      })
    } catch (error) {
      console.error("Error adding to cart:", error)
      toast({
        title: "Error adding to cart",
        description: "Failed to add item to cart. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const removeItem = async (itemId: string) => {
    setIsLoading(true)
    try {
      await removeFromCart(itemId)

      const item = items.find((item) => item.id === itemId)
      if (item) {
        toast({
          title: "Removed from cart",
          description: `${item.name} has been removed from your cart.`,
        })
      }

      await refreshCart()
    } catch (error) {
      console.error("Error removing from cart:", error)
      toast({
        title: "Error removing item",
        description: "Failed to remove item from cart. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const updateQuantity = async (itemId: string, quantity: number) => {
    if (quantity < 1) {
      await removeItem(itemId)
      return
    }

    setIsLoading(true)
    try {
      await updateCartItem(itemId, quantity)
      await refreshCart()
    } catch (error) {
      console.error("Error updating quantity:", error)
      toast({
        title: "Error updating quantity",
        description: "Failed to update item quantity. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const clearCart = async () => {
    await clearCartMock()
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
        isLoading,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        refreshCart,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}
