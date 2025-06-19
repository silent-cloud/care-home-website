import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { AntdRegistry } from "@ant-design/nextjs-registry";
import "./globals.css";
import React from "react";
import "@ant-design/v5-patch-for-react-19";
import AntdLayout from "@/app/components/AntdLayout";

const geistSans = Geist({
	variable: "--font-geist-sans",
	subsets: ["latin"],
});

const geistMono = Geist_Mono({
	variable: "--font-geist-mono",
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
			<body
				className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
				<AntdRegistry>
                    <AntdLayout>
                        {children}
                    </AntdLayout>
                </AntdRegistry>
			</body>
		</html>
	);
}
