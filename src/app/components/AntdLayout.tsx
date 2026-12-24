"use client";
import React, { useState } from "react";
import Link from "next/link";
import type { MenuProps } from "antd";
import { Layout, Menu, ConfigProvider, Image } from "antd";
import { MenuOutlined } from "@ant-design/icons";

type MenuItem = Required<MenuProps>['items'][number];

const { Header, Content, Footer } = Layout;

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
	...(process.env.NODE_ENV === "production"
		? []
		: [{
			label: <Link href="/login">Login</Link>,
			key: "login",
		}]),
];

const AntdLayout = ({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) => {
    const [current, setCurrent] = useState("home");

    const onClick: MenuProps['onClick'] = (e: { key: React.SetStateAction<string>; }) => {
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
                    Menu: {
                        itemBg: "transparent",
                        itemColor: "#355a3b",
                        horizontalItemSelectedColor: "#355a3b",
                    }
                },
                token: {
                    fontFamily: "Lexend",
                    colorPrimary: "#426d49",
                    borderRadius: 12,
                },
            }}
        >
            <Layout className="site-layout">
                <Header className="site-header">
                    <Link href="/" className="site-logo">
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
                        overflowedIndicator={<MenuOutlined style={{ fontSize: "24px", color: "#546a57" }} />}
                    />
                </Header>
                <Content className="site-content">
                    {children}
                </Content>
                <Footer className="site-footer">
                    <div>
                        <strong>Long Creek Haven Care Home, LLC</strong>
                        {" · "}
                        <a href="tel:+19167726224">916-772-6224</a>
                        {" · "}
                        <a href="mailto:longcreekhavencarehome@gmail.com">longcreekhavencarehome@gmail.com</a>
                    </div>
                    <div>1415 Long Creek Way, Roseville, CA 95747</div>
                    <div>Copyright ©{new Date().getFullYear()} Long Creek Haven Care Home, LLC - All Rights Reserved.</div>
                </Footer>
            </Layout>
        </ConfigProvider>
	);
};

export default AntdLayout;
