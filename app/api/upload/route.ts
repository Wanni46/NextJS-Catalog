import { NextRequest, NextResponse } from 'next/server';
import { withAdminAuth } from '@/lib/auth';
import { uploadImage } from '@/lib/cloudinary';

// POST /api/upload – admin only
// Body: { image: "data:image/...;base64,..." }
export async function POST(req: NextRequest) {
    return withAdminAuth(req, async (_, _admin) => {
        try {
            const { image } = await req.json();

            if (!image || !image.startsWith('data:image/')) {
                return NextResponse.json({ error: 'Invalid image data' }, { status: 400 });
            }

            const url = await uploadImage(image, 'catalog/products');
            return NextResponse.json({ url });
        } catch (error) {
            console.error('POST /api/upload error:', error);
            return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
        }
    });
}
