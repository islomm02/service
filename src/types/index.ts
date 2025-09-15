export interface Service {
    type: "Feature";
    id: number;
    geometry: {
        type: "Point";
        coordinates: [number, number];
    };
    properties: {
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
