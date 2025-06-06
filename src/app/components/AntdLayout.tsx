"use client";
import React from "react";
import Link from "next/link";
import type { MenuProps } from "antd";
import { Breadcrumb, Layout, Menu, Typography, theme } from "antd";

type MenuItem = Required<MenuProps>['items'][number];

const { Header, Content, Footer } = Layout;
const { Title } = Typography;

const items: MenuItem[] = [
	{
		label: "About",
		key: "about",
	},
	{
		label: "Contact Us",
		key: "contactus",
	},
	{
		label: "FAQ",
		key: "faq",
	},
	{
		key: "services",
		label: <Link href="/services">Services</Link>,
	},
];

const AntdLayout = ({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) => {
	const {
		token: { colorBgContainer, borderRadiusLG },
	} = theme.useToken();

	return (
		<Layout>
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
					style={{ flex: 1, minWidth: 0, justifyContent: "flex-end" }}
				/>
			</Header>
			<Content>
				{children}
			</Content>
			<Footer style={{ textAlign: "center" }}>
				Copyright ©{new Date().getFullYear()} Long Creek Haven Care Home LLC - All Rights Reserved.
            </Footer>
		</Layout>
	);
};

export default AntdLayout;
