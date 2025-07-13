"use client";
import React from "react";
import Link from "next/link";
import type { MenuProps } from "antd";
import { Layout, Menu, Typography, ConfigProvider } from "antd";

type MenuItem = Required<MenuProps>['items'][number];

const { Header, Content, Footer } = Layout;
const { Title } = Typography;

const items: MenuItem[] = [
    {
        label: <Link href="/">Home</Link>,
        key: "home",
    },
{
		key: "services",
		label: <Link href="/services">Services</Link>,
	},
	{
		label: <Link href="/about">About</Link>,
		key: "about",
	},
	{
		label: <Link href="/contact">Contact Us</Link>,
		key: "contactus",
	},
    /*
	{
		label: <Link href="/faq">FAQ</Link>,
		key: "faq",
	},
    */
];

const AntdLayout = ({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) => {

	return (
        <ConfigProvider
            theme={{
                components: {
                    Carousel: {
                        dotWidth: 64,
                        dotActiveWidth: 64,
                        dotHeight: 8,
                    },
                },
                token: {
                    fontFamily: "Lexend",
                },
            }}
        >
            <Layout style={{ height: "100%" }}>
                <Header style={{ display: "flex", alignItems: "center" }}>
                    <div className="demo-logo" />
                    <Link href="/">
                        <Title level={3} style={{ color: "white", margin: 0, flex: 1 }}>
                            Long Creek Haven Care Home
                        </Title>
                    </Link>
                    <Menu
                        theme="dark"
                        mode="horizontal"
                        defaultSelectedKeys={["2"]}
                        items={items}
                        style={{ flex: 1, minWidth: 0, justifyContent: "flex-end", fontSize: "24px" }}
                    />
                </Header>
                <Content>
                    {children}
                </Content>
                <Footer style={{ textAlign: "center", flexGrow: 1 }}>
                    Copyright ©{new Date().getFullYear()} Long Creek Haven Care Home, LLC - All Rights Reserved.
                </Footer>
            </Layout>
        </ConfigProvider>
	);
};

export default AntdLayout;
