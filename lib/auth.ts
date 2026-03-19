import { SignJWT, jwtVerify } from 'jose';
import { NextRequest, NextResponse } from 'next/server';

const SECRET = new TextEncoder().encode(
    process.env.JWT_SECRET || 'fallback-secret-change-me'
);

export async function signToken(payload: Record<string, unknown>) {
    return new SignJWT(payload)
        .setProtectedHeader({ alg: 'HS256' })
        .setIssuedAt()
        .setExpirationTime('24h')
        .sign(SECRET);
}

export async function verifyToken(token: string) {
    try {
        const { payload } = await jwtVerify(token, SECRET);
        return payload;
    } catch {
        return null;
    }
}

export async function getAdminFromRequest(req: NextRequest) {
    const token =
        req.cookies.get('catalog_admin_token')?.value ||
        req.headers.get('authorization')?.replace('Bearer ', '');

    if (!token) return null;
    return verifyToken(token);
}

export function unauthorizedResponse() {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
}

/** Higher-order helper: wraps a route handler, injects the admin payload */
export async function withAdminAuth(
    req: NextRequest,
    handler: (req: NextRequest, admin: Record<string, unknown>) => Promise<NextResponse>
): Promise<NextResponse> {
    const admin = await getAdminFromRequest(req);
    if (!admin) return unauthorizedResponse();
    return handler(req, admin as Record<string, unknown>);
}
