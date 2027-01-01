import { NextRequest, NextResponse } from 'next/server';

export function GET(request: NextRequest) {
    return new NextResponse(null, {
        status: 303,
        headers: {
            Location: `/reset-password${request.nextUrl.search}`,
            'Cache-Control': 'no-store',
            'Referrer-Policy': 'no-referrer',
        },
    });
}
