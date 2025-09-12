export interface Product {
  id: string
  name: string
  description: string
  shortDescription: string
  price: number
  originalPrice?: number
  discount?: number
  category: string
  brand: string
  sku: string
  images: string[]
  rating: number
  reviewCount: number
  inStock: boolean
  quantity: number
  specifications: Record<string, string>
  compatibility: string[]
  warranty: string
  certifications: string[]
  reviews: number
  stock: number
}

export interface Category {
  id: string
  name: string
  slug: string
  description: string
  image: string
  productCount: number
}

export interface Review {
  id: string
  productId: string
  userId: string
  userName: string
  rating: number
  title: string
  comment: string
  date: string
  verified: boolean
  helpful: number
}

export interface Shop {
  id: string
  name: string
  address: string
  phone: string
  telegram: string
  email: string
  coordinates: {
    lat: number
    lng: number
  }
  workingHours: string
  paymentMethods: string[]
}

export interface User {
  id: string
  name: string
  email: string
  avatar?: string
}

export interface CartItem {
  productId: string
  quantity: number
  selectedVariant?: string
}

export interface FilterOptions {
  categories: string[]
  brands: string[]
  priceRange: [number, number]
  rating: number
  inStock: boolean
}
