import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { updateProductPopularity } from '@/lib/products';

// POST /api/popularity/[id]
// Body: { type: "view" | "whatsapp" }
export async function POST(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const { id } = params;
        const { type } = await req.json();

        if (!['view', 'whatsapp'].includes(type)) {
            return NextResponse.json({ error: 'type must be "view" or "whatsapp"' }, { status: 400 });
        }

        const column = type === 'view' ? 'views' : 'whatsapp_clicks';

        // Upsert popularity_metrics row
        await pool.query(
            `INSERT INTO popularity_metrics (product_id, ${column})
       VALUES ($1, 1)
       ON CONFLICT (product_id) DO UPDATE
       SET ${column} = popularity_metrics.${column} + 1, updated_at = NOW()`,
            [id]
        );

        // Recalculate popularity
        const client = await pool.connect();
        try {
            await updateProductPopularity(
                client as Parameters<typeof updateProductPopularity>[0],
                id
            );
        } finally {
            client.release();
        }

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('POST /api/popularity/[id] error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
