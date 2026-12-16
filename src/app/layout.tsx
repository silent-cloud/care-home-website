import type { Metadata } from "next";
import { Roboto, Lexend } from "next/font/google";
import { AntdRegistry } from "@ant-design/nextjs-registry";
// @ts-ignore Next.js handles CSS imports at build time.
import "./globals.css";
import React from "react";
import AntdLayout from "@/app/components/AntdLayout";
import { Analytics } from "@vercel/analytics/next"
import { getSiteUrl } from "@/lib/site";

/*
const geistSans = Geist({
	variable: "--font-geist-sans",
	subsets: ["latin"],
});

const geistMono = Geist_Mono({
	variable: "--font-geist-mono",
	subsets: ["latin"],
});
*/

const roboto = Roboto({
    variable: "--font-roboto",
    subsets: ["latin"],
});

const lexend = Lexend({
    variable: "--font-lexend",
    subsets: ["latin"],
});

export const metadata: Metadata = {
    metadataBase: new URL(getSiteUrl()),
    applicationName: "Long Creek Haven Care Home",
    alternates: {
        canonical: "/",
    },
	title: {
        template: "%s | Long Creek Haven Care Home",
        default: "Senior Care Home in Roseville, CA | Long Creek Haven"
    },
	description: "A warm and welcoming senior care home in Roseville, California, providing personalized assistance with daily living in a safe, comfortable environment.",
    keywords: [
        "care home Roseville CA",
        "senior care Roseville",
        "assisted living Roseville",
        "adult residential care Roseville",
        "daily living assistance",
    ],
    openGraph: {
        type: "website",
        locale: "en_US",
        url: "/",
        siteName: "Long Creek Haven Care Home",
        title: "Long Creek Haven Care Home",
        description: "Personalized senior care in a safe, comfortable home-like environment in Roseville, California.",
        images: [
            {
                url: "/assets/care_home_front_10x4.png",
                width: 1200,
                height: 480,
                alt: "Front view of Long Creek Haven Care Home",
            },
        ],
    },
    twitter: {
        card: "summary_large_image",
        title: "Long Creek Haven Care Home",
        description: "Personalized senior care in Roseville, California.",
        images: ["/assets/care_home_front_10x4.png"],
    },
};

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {

	return (
		<html lang="en">
			<body className={` ${lexend.variable} ${roboto.variable} antialiased`}>
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{
                        __html: JSON.stringify({
                            "@context": "https://schema.org",
                            "@type": "LocalBusiness",
                            "@id": `${getSiteUrl()}#business`,
                            name: "Long Creek Haven Care Home",
                            url: getSiteUrl(),
                            image: `${getSiteUrl()}/assets/care_home_front_10x4.png`,
                            logo: `${getSiteUrl()}/logo.png`,
                            description: "A warm and welcoming senior care home in Roseville, California, offering personalized assistance with daily living.",
                            telephone: "+1-916-772-6224",
                            email: "longcreekhavencarehome@gmail.com",
                            address: {
                                "@type": "PostalAddress",
                                streetAddress: "1415 Long Creek Way",
                                addressLocality: "Roseville",
                                addressRegion: "CA",
                                postalCode: "95747",
                                addressCountry: "US",
                            },
                            areaServed: {
                                "@type": "City",
                                name: "Roseville",
                            },
                            hasOfferCatalog: {
                                "@type": "OfferCatalog",
                                name: "Care services",
                                itemListElement: [
                                    {
                                        "@type": "Offer",
                                        itemOffered: {
                                            "@type": "Service",
                                            name: "Assistance with bathing, dressing, grooming, and personal hygiene",
                                        },
                                    },
                                    {
                                        "@type": "Offer",
                                        itemOffered: {
                                            "@type": "Service",
                                            name: "Medication management and reminders",
                                        },
                                    },
                                    {
                                        "@type": "Offer",
                                        itemOffered: {
                                            "@type": "Service",
                                            name: "Meal preparation and dietary assistance",
                                        },
                                    },
                                    {
                                        "@type": "Offer",
                                        itemOffered: {
                                            "@type": "Service",
                                            name: "Mobility assistance and fall prevention",
                                        },
                                    },
                                ],
                            },
                        }),
                    }}
                />
				<AntdRegistry>
                    <AntdLayout>
                        {children}
                        <Analytics />
                    </AntdLayout>
                </AntdRegistry>
			</body>
		</html>
	);
}
