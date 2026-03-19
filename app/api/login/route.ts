import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import pool from '@/lib/db';
import { signToken } from '@/lib/auth';

export async function POST(req: NextRequest) {
    try {
        const { email, password } = await req.json();

        if (!email || !password) {
            return NextResponse.json({ error: 'Email and password required' }, { status: 400 });
        }

        const { rows } = await pool.query(
            'SELECT * FROM admins WHERE email = $1',
            [email]
        );
        const admin = rows[0];

        if (!admin) {
            console.warn(`Login failed: No admin found for email ${email}`);
            return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
        }

        const passwordMatch = await bcrypt.compare(password, admin.password);

        if (!passwordMatch) {
            console.warn(`Login failed: Password mismatch for email ${email}`);
            return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
        }

        const token = await signToken({ id: admin.id, email: admin.email, name: admin.name });

        const response = NextResponse.json({
            success: true,
            admin: { id: admin.id, name: admin.name, email: admin.email },
        });

        response.cookies.set('catalog_admin_token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 60 * 60 * 24, // 24 hours
            path: '/',
        });

        return response;
    } catch (error) {
        console.error('Login error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
