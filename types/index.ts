export interface Product {
    id: string;
    name: string;
    description: string;
    category: string;
    price: number;
    images: string[];
    popularity: number;
    badges: string[];
    views: number;
    whatsapp_clicks: number;
    admin_rating: number;
    created_at: string;
    updated_at: string;
}

export interface BadgeThreshold {
    id: string;
    badge_name: string;
    min_score: number;
    color: string;
}

export interface Admin {
    id: string;
    name: string;
    email: string;
}

export interface PopularityMetrics {
    product_id: string;
    views: number;
    whatsapp_clicks: number;
    admin_rating: number;
}
