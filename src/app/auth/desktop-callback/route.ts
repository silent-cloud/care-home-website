import { NextRequest, NextResponse } from 'next/server';

const recoveryParameters = ['code', 'sb_flow_id', 'error', 'error_code', 'error_description'];

export function GET(request: NextRequest) {
    const params = request.nextUrl.searchParams;
    const code = params.get('code');
    const error = params.get('error');

    if (request.nextUrl.search.length > 4096
        || (!code && !error) || (code && error)
        || Array.from(params.keys()).some((key) => !recoveryParameters.includes(key) || params.getAll(key).length !== 1)) {
        return new NextResponse('This recovery link is invalid or expired. Request a new link in the desktop app.', {
            status: 400,
            headers: { 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' },
        });
    }

    const destination = new URL('longcreekhaven://auth/callback');
    destination.search = request.nextUrl.search;
    return new NextResponse(null, {
        status: 303,
        headers: {
            Location: destination.href,
            'Cache-Control': 'no-store',
            'Referrer-Policy': 'no-referrer',
        },
    });
}
