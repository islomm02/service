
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

export interface Service {
    type: "Feature";
    id: number;
    geometry: {
      type: "Point";
      coordinates: [number, number];
    };
    properties: {
      telegram?: string
      extra_services: [{id:number, name: string}]
        name: string;
        description: string;
        address: string;
        phone_number: string;
        start_time: string;
        end_time: string;
        working_days: number[];
        category: {
            id: number;
            name: string;
            slug: string;
        };
        owner: string;
        is_active: boolean;
        created_at: string;
        images: {
            id: number;
            image: string;
            image_url: string;
            is_active: boolean;
            created_at: string;
        }[];
        average_rating: number;
        review_count: number;
        verified_review_count: number;
        status: "pending" | "enabled" | "disabled" | string;
        detailed_ratings: {
            location: number;
            price: number;
            quality: number;
            staff: number;
        };
        rating_breakdown: {
            1: number;
            2: number;
            3: number;
            4: number;
            5: number;
        };
    };
}

export interface ServiceList {
    id: number;
    name: string;
    description: string;
    address: string;
    phone_number: string;
    start_time: string;
    end_time: string;
    telegram?: string
    working_days: number[];
    category: {
        id: number;
        name: string;
        slug: string;
    };
    owner: string;
    is_active: boolean;
    created_at: string;
    images: {
        id: number;
        image: string;
        image_url: string;
        is_active: boolean;
        created_at: string;
    }[];
    average_rating: number;
    review_count: number;
    status: "pending" | "enabled" | "disabled" | string;
    distance: number | null;
    lat: number;
    lon: number;
}
export interface CommentType {
    id: number;
    service: number;
    service_name: string;
    user: number;
    user_name: string;
    title:string;
    comment: string;
    overall_rating: number;
    quality_rating: number;
    price_rating: number;
    location_rating: number;
    staff_rating: number;
    is_verified: boolean;
    average_detailed_rating: number;
    likes_count: number;
    dislikes_count: number;
    user_like: any;
    has_response: boolean;
    created_at: string;
}
