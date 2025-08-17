"use client";
import React, { useState } from "react";
import Link from "next/link";
import type { MenuProps } from "antd";
import { Layout, Menu, Typography, ConfigProvider, Image } from "antd";
import { MenuOutlined } from "@ant-design/icons";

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
    const [current, setCurrent] = useState("home");

    const onClick: MenuProps['onClick'] = (e) => {
        setCurrent(e.key);
    };

	return (
        <ConfigProvider
            theme={{
                components: {
                    Carousel: {
                        dotWidth: 64,
                        dotActiveWidth: 64,
                        dotHeight: 8,
                    },
                    Layout: {
                        headerBg: "#A8D4AD",
                        footerBg: "#A8D4AD",
                    },
                    Menu: {
                        itemBg: "#A8D4AD",
                        itemColor: "#546a57",
                        horizontalItemSelectedColor: "#546a57",
                    }
                },
                token: {
                    fontFamily: "Lexend",
                },
            }}
        >
            <Layout style={{ minHeight: "100vh" }}>
                <Header style={{ display: "flex", alignItems: "center", position: "sticky", top: 0, zIndex: 1000, width: "100%", height: "90px" }}>
                    <Link href="/" style={{ display: "flex", alignItems: "center", marginRight: "auto" }}>
                        <Image
                            onClick={() => setCurrent("home")}
                            src="/logo.png"
                            alt="Long Creek Haven Care Home Logo"
                            preview={false}
                        />
                    </Link>
                    <Menu
                        onClick={onClick}
                        mode="horizontal"
                        selectedKeys={[current]}
                        items={items}
                        style={{ flex: 1, minWidth: 0, justifyContent: "flex-end", fontSize: "24px", border: "none" }}
                        overflowedIndicator={<MenuOutlined style={{ fontSize: "24px", color: "#546a57" }} />}
                    />
                </Header>
                <Content>
                    {children}
                </Content>
                <Footer style={{ textAlign: "center" }}>
                    Copyright ©{new Date().getFullYear()} Long Creek Haven Care Home, LLC - All Rights Reserved.
                </Footer>
            </Layout>
        </ConfigProvider>
	);
};

export default AntdLayout;
