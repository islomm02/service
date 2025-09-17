import { products } from "@/data/sampleData"

// Types for mock database
export interface MockUser {
  id: string
  email: string
  name: string
  created_at: string
}

export interface MockProduct {
  id: string
  name: string
  price: number
  image_url: string
  brand: string
  in_stock: boolean
  categories?: { name: string }
}

export interface MockCartItem {
  id: string
  product_id: string
  quantity: number
  user_id: string
  product?: MockProduct
}

export interface MockCategory {
  id: string
  name: string
  slug: string
  description?: string
  product_count: number
}

export interface MockBrand {
  id: string
  name: string
  product_count: number
}

// Mock user storage
let currentUser: MockUser | null = null

// Mock data storage using localStorage
const STORAGE_KEYS = {
  USER: "avtoservis_user",
  CART: "avtoservis_cart",
  WISHLIST: "avtoservis_wishlist",
  ORDERS: "avtoservis_orders",
}

// Helper functions for localStorage
const getFromStorage = (key: string) => {
  if (typeof window === "undefined") return null
  try {
    const item = localStorage.getItem(key)
    return item ? JSON.parse(item) : null
  } catch {
    return null
  }
}

const setToStorage = (key: string, value: any) => {
  if (typeof window === "undefined") return
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch (error) {
    console.error("Error saving to localStorage:", error)
  }
}

// User authentication functions
export const signIn = async (
  email: string,
  password: string,
): Promise<{ user: MockUser | null; error: string | null }> => {
  try {
    // Simple mock authentication - accept any email with password "password"
    if (password === "password" && email.includes("@")) {
      const user: MockUser = {
        id: "1",
        email,
        name: email.split("@")[0],
        created_at: new Date().toISOString(),
      }
      currentUser = user
      setToStorage(STORAGE_KEYS.USER, user)
      return { user, error: null }
    }
    return { user: null, error: "Invalid email or password" }
  } catch (error) {
    return { user: null, error: "Authentication failed" }
  }
}

export const signUp = async (
  email: string,
  password: string,
  name: string,
): Promise<{ user: MockUser | null; error: string | null }> => {
  try {
    // Simple mock sign up
    if (email.includes("@") && password.length >= 6) {
      const user: MockUser = {
        id: Date.now().toString(),
        email,
        name,
        created_at: new Date().toISOString(),
      }
      currentUser = user
      setToStorage(STORAGE_KEYS.USER, user)
      return { user, error: null }
    }
    return { user: null, error: "Invalid registration data" }
  } catch (error) {
    return { user: null, error: "Registration failed" }
  }
}

export const signOut = async (): Promise<void> => {
  currentUser = null
  if (typeof window !== "undefined") {
    localStorage.removeItem(STORAGE_KEYS.USER)
  }
}

export const getCurrentUser = async (): Promise<MockUser | null> => {
  if (currentUser) return currentUser

  const storedUser = getFromStorage(STORAGE_KEYS.USER)
  if (storedUser) {
    currentUser = storedUser
    return storedUser
  }

  return null
}

// Product functions
export const getProducts = async ({ limit = 50 }: { limit?: number } = {}): Promise<MockProduct[]> => {
  return products.slice(0, limit).map((product) => ({
    id: product.id,
    name: product.name,
    price: product.price,
    image_url: product.images[0],
    brand: product.brand,
    in_stock: product.inStock,
    categories: { name: product.category },
  }))
}

export const getProductById = async (id: string): Promise<MockProduct | null> => {
  const product = products.find((p) => p.id === id)
  if (!product) return null

  return {
    id: product.id,
    name: product.name,
    price: product.price,
    image_url: product.images[0],
    brand: product.brand,
    in_stock: product.inStock,
    categories: { name: product.category },
  }
}

export const getCategories = async (): Promise<MockCategory[]> => {
  return [
    {
      id: "1",
      name: "Spare Parts",
      slug: "spare-parts",
      description: "High-quality automotive spare parts",
      product_count: 156,
    },
    {
      id: "2",
      name: "Oil",
      slug: "oil",
      description: "Engine oils and lubricants",
      product_count: 89,
    },
    {
      id: "3",
      name: "Batteries",
      slug: "batteries",
      description: "Car batteries and electrical components",
      product_count: 45,
    },
    {
      id: "4",
      name: "Tires",
      slug: "tires",
      description: "Premium tires for all vehicle types",
      product_count: 78,
    },
    {
      id: "5",
      name: "Filters",
      slug: "filters",
      description: "Air, oil, and fuel filters",
      product_count: 92,
    },
  ]
}

export const getBrands = async (): Promise<string[]> => {
  const brandCounts: { [key: string]: number } = {}
  products.forEach((product) => {
    brandCounts[product.brand] = (brandCounts[product.brand] || 0) + 1
  })

  return Object.keys(brandCounts).sort()
}

// Cart functions
export const getCartItemsClient = async (): Promise<MockCartItem[]> => {
  const user = await getCurrentUser()
  if (!user) return []

  const cartItems = getFromStorage(STORAGE_KEYS.CART) || []

  // Populate product details
  const itemsWithProducts = await Promise.all(
    cartItems.map(async (item: any) => {
      const product = await getProductById(item.product_id)
      return {
        ...item,
        product,
      }
    }),
  )

  return itemsWithProducts
}

export const addToCart = async (productId: string, quantity = 1): Promise<void> => {
  const user = await getCurrentUser()
  if (!user) throw new Error("User not authenticated")

  const cartItems = getFromStorage(STORAGE_KEYS.CART) || []
  const existingItemIndex = cartItems.findIndex((item: any) => item.product_id === productId)

  if (existingItemIndex >= 0) {
    cartItems[existingItemIndex].quantity += quantity
  } else {
    cartItems.push({
      id: Date.now().toString(),
      product_id: productId,
      quantity,
      user_id: user.id,
    })
  }

  setToStorage(STORAGE_KEYS.CART, cartItems)
}

export const removeFromCart = async (itemId: string): Promise<void> => {
  const cartItems = getFromStorage(STORAGE_KEYS.CART) || []
  const filteredItems = cartItems.filter((item: any) => item.id !== itemId)
  setToStorage(STORAGE_KEYS.CART, filteredItems)
}

export const updateCartItem = async (itemId: string, quantity: number): Promise<void> => {
  const cartItems = getFromStorage(STORAGE_KEYS.CART) || []
  const itemIndex = cartItems.findIndex((item: any) => item.id === itemId)

  if (itemIndex >= 0) {
    cartItems[itemIndex].quantity = quantity
    setToStorage(STORAGE_KEYS.CART, cartItems)
  }
}

export const clearCartMock = async (): Promise<void> => {
  setToStorage(STORAGE_KEYS.CART, [])
}

// Wishlist functions
export const getWishlistItemsClient = async (): Promise<string[]> => {
  const user = await getCurrentUser()
  if (!user) return []

  return getFromStorage(STORAGE_KEYS.WISHLIST) || []
}

export const addToWishlist = async (productId: string): Promise<void> => {
  const user = await getCurrentUser()
  if (!user) throw new Error("User not authenticated")

  const wishlistItems = getFromStorage(STORAGE_KEYS.WISHLIST) || []
  if (!wishlistItems.includes(productId)) {
    wishlistItems.push(productId)
    setToStorage(STORAGE_KEYS.WISHLIST, wishlistItems)
  }
}

export const removeFromWishlist = async (productId: string): Promise<void> => {
  const wishlistItems = getFromStorage(STORAGE_KEYS.WISHLIST) || []
  const filteredItems = wishlistItems.filter((id: string) => id !== productId)
  setToStorage(STORAGE_KEYS.WISHLIST, filteredItems)
}

// Order functions
export const createOrder = async (orderData: any): Promise<any> => {
  const user = await getCurrentUser()
  if (!user) throw new Error("User not authenticated")

  const orders = getFromStorage(STORAGE_KEYS.ORDERS) || []
  const newOrder = {
    id: Date.now().toString(),
    user_id: user.id,
    ...orderData,
    created_at: new Date().toISOString(),
    status: "pending",
  }

  orders.push(newOrder)
  setToStorage(STORAGE_KEYS.ORDERS, orders)

  // Clear cart after order
  await clearCartMock()

  return newOrder
}

export const getUserOrders = async (): Promise<any[]> => {
  const user = await getCurrentUser()
  if (!user) return []

  const orders = getFromStorage(STORAGE_KEYS.ORDERS) || []
  return orders.filter((order: any) => order.user_id === user.id)
}
