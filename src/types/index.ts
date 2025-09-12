export interface Service {
  id: number;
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
  } | null;
  owner: string;
  is_active: boolean;
  created_at: string; 
  images: {
    id: number;
    image: string;
    image_url: string;
    created_at: string;
    is_active: boolean;
  }[];
  distance: number | null;
  lat: number;
  lon: number;
  average_rating: number;
  review_count: number;
  location?: number[];
  status?: "pending" | "enabled" | "disabled" | string
};
