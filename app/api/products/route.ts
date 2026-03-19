import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { withAdminAuth } from '@/lib/auth';
import { updateProductPopularity } from '@/lib/products';

// GET /api/products – public, supports search/filter query params
export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const search = searchParams.get('search') || '';
        const category = searchParams.get('category') || '';
        const minPrice = searchParams.get('minPrice');
        const maxPrice = searchParams.get('maxPrice');
        const badge = searchParams.get('badge') || '';
        const hot = searchParams.get('hot');

        const conditions: string[] = [];
        const values: (string | number)[] = [];
        let i = 1;

        if (search) {
            conditions.push(`(p.name ILIKE $${i} OR p.category ILIKE $${i} OR CAST(p.price AS TEXT) ILIKE $${i})`);
            values.push(`%${search}%`);
            i++;
        }
        if (category) {
            conditions.push(`p.category = $${i}`);
            values.push(category);
            i++;
        }
        if (minPrice) {
            conditions.push(`p.price >= $${i}`);
            values.push(parseFloat(minPrice));
            i++;
        }
        if (maxPrice) {
            conditions.push(`p.price <= $${i}`);
            values.push(parseFloat(maxPrice));
            i++;
        }
        if (badge) {
            conditions.push(`$${i} = ANY(p.badges)`);
            values.push(badge);
            i++;
        }
        if (hot === 'true') {
            conditions.push(`array_length(p.badges, 1) > 0`);
        }

        const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

        const query = `
      SELECT
        p.*,
        COALESCE(pm.views, 0) AS views,
        COALESCE(pm.whatsapp_clicks, 0) AS whatsapp_clicks,
        COALESCE(pm.admin_rating, 0) AS admin_rating
      FROM products p
      LEFT JOIN popularity_metrics pm ON pm.product_id = p.id
      ${where}
      ORDER BY p.popularity DESC, p.created_at DESC
    `;

        const { rows } = await pool.query(query, values);

        return NextResponse.json({ products: rows });
    } catch (error) {
        console.error('GET /api/products error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

// POST /api/products – admin only
export async function POST(req: NextRequest) {
    return withAdminAuth(req, async (_, _admin) => {
        try {
            const body = await req.json();
            const { name, description, category, price, images, admin_rating } = body;

            if (!name || !category || price === undefined) {
                return NextResponse.json({ error: 'name, category, price are required' }, { status: 400 });
            }

            const client = await pool.connect();
            try {
                await client.query('BEGIN');

                const { rows } = await client.query(
                    `INSERT INTO products (name, description, category, price, images)
           VALUES ($1, $2, $3, $4, $5)
           RETURNING *`,
                    [name, description || '', category, price, images || []]
                );
                const product = rows[0];

                await client.query(
                    `INSERT INTO popularity_metrics (product_id, admin_rating)
           VALUES ($1, $2)`,
                    [product.id, admin_rating || 0]
                );

                await updateProductPopularity(client, product.id);

                await client.query('COMMIT');
                return NextResponse.json({ product }, { status: 201 });
            } catch (err) {
                await client.query('ROLLBACK');
                throw err;
            } finally {
                client.release();
            }
        } catch (error) {
            console.error('POST /api/products error:', error);
            return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
        }
    });
}
