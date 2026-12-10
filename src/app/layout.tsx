import type { Metadata } from "next";
import { Roboto, Lexend } from "next/font/google";
import { AntdRegistry } from "@ant-design/nextjs-registry";
// @ts-ignore Next.js handles CSS imports at build time.
import "./globals.css";
import React from "react";
import AntdLayout from "@/app/components/AntdLayout";
import { Analytics } from "@vercel/analytics/next"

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
	title: {
        template: "%s | Long Creek Haven Care Home",
        default: "Long Creek Haven Care Home"
    },
	description: "A warm and welcoming care home in Roseville, CA",
};

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {

	return (
		<html lang="en">
			<body className={` ${lexend.variable} ${roboto.variable} antialiased`}>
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
