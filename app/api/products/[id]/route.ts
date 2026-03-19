import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { withAdminAuth } from '@/lib/auth';
import { updateProductPopularity } from '@/lib/products';

// PUT /api/products/[id] – admin only
export async function PUT(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    return withAdminAuth(req, async (_, _admin) => {
        try {
            const { id } = params;
            const body = await req.json();
            const { name, description, category, price, images, admin_rating } = body;

            const client = await pool.connect();
            try {
                await client.query('BEGIN');

                const { rows } = await client.query(
                    `UPDATE products
           SET name = COALESCE($1, name),
               description = COALESCE($2, description),
               category = COALESCE($3, category),
               price = COALESCE($4, price),
               images = COALESCE($5, images),
               updated_at = NOW()
           WHERE id = $6
           RETURNING *`,
                    [name, description, category, price, images, id]
                );

                if (!rows[0]) {
                    await client.query('ROLLBACK');
                    return NextResponse.json({ error: 'Product not found' }, { status: 404 });
                }

                if (admin_rating !== undefined) {
                    await client.query(
                        `UPDATE popularity_metrics SET admin_rating = $1, updated_at = NOW() WHERE product_id = $2`,
                        [admin_rating, id]
                    );
                }

                await updateProductPopularity(client, id);
                await client.query('COMMIT');

                const { rows: updated } = await pool.query(
                    `SELECT p.*, pm.views, pm.whatsapp_clicks, pm.admin_rating
           FROM products p
           LEFT JOIN popularity_metrics pm ON pm.product_id = p.id
           WHERE p.id = $1`,
                    [id]
                );

                return NextResponse.json({ product: updated[0] });
            } catch (err) {
                await client.query('ROLLBACK');
                throw err;
            } finally {
                client.release();
            }
        } catch (error) {
            console.error('PUT /api/products/[id] error:', error);
            return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
        }
    });
}

// DELETE /api/products/[id] – admin only
export async function DELETE(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    return withAdminAuth(req, async (_, _admin) => {
        try {
            const { id } = params;
            const { rows } = await pool.query(
                'DELETE FROM products WHERE id = $1 RETURNING id',
                [id]
            );
            if (!rows[0]) {
                return NextResponse.json({ error: 'Product not found' }, { status: 404 });
            }
            return NextResponse.json({ success: true });
        } catch (error) {
            console.error('DELETE /api/products/[id] error:', error);
            return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
        }
    });
}

// GET /api/products/[id] – public
export async function GET(
    _req: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const { id } = params;
        const { rows } = await pool.query(
            `SELECT p.*, pm.views, pm.whatsapp_clicks, pm.admin_rating
       FROM products p
       LEFT JOIN popularity_metrics pm ON pm.product_id = p.id
       WHERE p.id = $1`,
            [id]
        );
        if (!rows[0]) {
            return NextResponse.json({ error: 'Product not found' }, { status: 404 });
        }
        return NextResponse.json({ product: rows[0] });
    } catch (error) {
        console.error('GET /api/products/[id] error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
