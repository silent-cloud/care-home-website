'use client';
import React from 'react';
import type { Metadata } from "next";
import { Card, Row, Col, Image, Typography, Space } from 'antd';
import '@ant-design/v5-patch-for-react-19';

const { Title } = Typography;

export const metadata: Metadata = {
    title: 'About',
    description: 'Learn more about Long Creek Haven Care Home',
}

const About = () => {
    return (
        <Card style={{ boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)", padding: '5%' }}>
            <Card style={{ boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)" }}>
                <Row gutter={[16, 16]} style={{ marginTop: "20px", padding: "0 20px" }}>
                    <Col xl={12} style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                        <Image
                            src="/assets/lita_picture.jpg"
                            alt="Picture of Lita, the owner of Long Creek Haven Care Home"
                            preview={false}
                            style={{ maxWidth: '100%', borderRadius: '8px', boxShadow: '8px 16px 6px rgba(0, 0, 0, 0.5)' }}
                        />
                    </Col>
                    <Col xl={12}>
                        <Space direction="vertical" size='large' style={{ width: '100%' }}>
                            <Title level={1} style={{ textAlign: 'right'}}>Lita D. Salva,  Care Home Administrator</Title>
                            <div style={{  padding: '2%' }}>
                                <Title level={4}>
                                    Lorum ipsum dolor sit amet, consectetur adipiscing elit.
                                    Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.
                                    Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.
                                    Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.
                                    Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.
                                </Title>
                            </div>
                        </Space>
                    </Col>
                </Row>
            </Card>
        </Card>
    )
}
export default About;