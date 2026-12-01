import { NextResponse } from 'next/server';
import { getBrochure, isBrochureLang, BROCHURE_FILES } from '@/lib/brochure';

export const dynamic = 'force-dynamic';

/** Canonical brochure URL: /api/brochure/en and /api/brochure/cn */
export async function GET(
    request: Request,
    { params }: { params: { lang: string } }
) {
    const lang = params.lang.toLowerCase();
    if (!isBrochureLang(lang)) {
        return new NextResponse('Unknown brochure language', { status: 404 });
    }

    try {
        const row = await getBrochure(lang);
        if (!row) {
            return new NextResponse('Brochure not uploaded yet', { status: 404 });
        }

        const buffer = row.data as Buffer;
        return new NextResponse(new Uint8Array(buffer), {
            status: 200,
            headers: {
                'Content-Type': row.mime_type || 'application/pdf',
                'Content-Length': buffer.length.toString(),
                // Short cache: the file is replaced in place when a new one is uploaded.
                'Cache-Control': 'public, max-age=300, must-revalidate',
                'Content-Disposition': `inline; filename="${BROCHURE_FILES[lang]}"`,
            },
        });
    } catch (error: any) {
        console.error('[API /brochure]', error);
        return new NextResponse('Internal Server Error', { status: 500 });
    }
}
