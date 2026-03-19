import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { withAdminAuth } from '@/lib/auth';
import { recalculateAllProductBadges } from '@/lib/products';

// GET /api/badges – public
export async function GET() {
    try {
        const { rows } = await pool.query(
            'SELECT * FROM badge_thresholds ORDER BY min_score DESC'
        );
        return NextResponse.json({ badges: rows });
    } catch (error) {
        console.error('GET /api/badges error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

// POST /api/badges – admin only
// Body: { thresholds: [{ badge_name, min_score, color }] }
export async function POST(req: NextRequest) {
    return withAdminAuth(req, async (_, _admin) => {
        try {
            const { thresholds } = await req.json();

            if (!Array.isArray(thresholds)) {
                return NextResponse.json({ error: 'thresholds array required' }, { status: 400 });
            }

            const client = await pool.connect();
            try {
                await client.query('BEGIN');
                await client.query('DELETE FROM badge_thresholds');

                for (const t of thresholds) {
                    await client.query(
                        `INSERT INTO badge_thresholds (badge_name, min_score, color)
             VALUES ($1, $2, $3)`,
                        [t.badge_name, t.min_score, t.color || 'orange']
                    );
                }

                // Recalculate all products based on new thresholds
                await recalculateAllProductBadges(client as any);

                await client.query('COMMIT');
            } catch (err) {
                await client.query('ROLLBACK');
                throw err;
            } finally {
                client.release();
            }

            return NextResponse.json({ success: true });
        } catch (error) {
            console.error('POST /api/badges error:', error);
            return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
        }
    });
}
