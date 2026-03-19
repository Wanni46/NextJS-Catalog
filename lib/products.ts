import pool from './db';

// Recalculate popularity score and badges for a product
export async function updateProductPopularity(
    client: { query: (q: string, v?: unknown[]) => Promise<{ rows: Record<string, any>[] }> },
    productId: string
) {
    const { rows: metrics } = await client.query(
        'SELECT views, whatsapp_clicks, admin_rating FROM popularity_metrics WHERE product_id = $1',
        [productId]
    );

    const m = metrics[0] || { views: 0, whatsapp_clicks: 0, admin_rating: 0 };
    const score = Math.floor((m.views || 0) * 0.3 + (m.whatsapp_clicks || 0) * 0.5 + (m.admin_rating || 0) * 5);

    // Fetch badge thresholds
    const { rows: thresholds } = await client.query(
        'SELECT badge_name, min_score FROM badge_thresholds ORDER BY min_score DESC'
    );
    const badges = thresholds
        .filter((t: any) => score >= t['min_score'])
        .map((t: any) => t['badge_name']);

    await client.query(
        'UPDATE products SET popularity = $1, badges = $2, updated_at = NOW() WHERE id = $3',
        [score, badges, productId]
    );
}

// Recalculate badges for all products based on current popularity and thresholds
export async function recalculateAllProductBadges(
    client: { query: (q: string, v?: unknown[]) => Promise<{ rows: Record<string, any>[] }> }
) {
    // 1. Fetch all badge thresholds
    const { rows: thresholds } = await client.query(
        'SELECT badge_name, min_score FROM badge_thresholds ORDER BY min_score DESC'
    );

    // 2. Fetch all products (we need their ID and current popularity score)
    const { rows: products } = await client.query(
        'SELECT id, popularity FROM products'
    );

    // 3. Update each product's badges
    for (const p of products) {
        const badges = thresholds
            .filter((t: any) => p.popularity >= t.min_score)
            .map((t: any) => t.badge_name);

        await client.query(
            'UPDATE products SET badges = $1, updated_at = NOW() WHERE id = $2',
            [badges, p.id]
        );
    }
}
