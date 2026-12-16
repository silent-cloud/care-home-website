import { NextRequest, NextResponse } from "next/server";

export function proxy(request: NextRequest) {
    if (process.env.NODE_ENV === "production") {
        return new NextResponse("Not Found", {
            status: 404,
            headers: {
                "Content-Type": "text/plain; charset=utf-8",
                "X-Robots-Tag": "noindex, nofollow",
            },
        });
    }

    return NextResponse.next();
}

export const config = {
    matcher: ["/login", "/create-account", "/faq"],
};
