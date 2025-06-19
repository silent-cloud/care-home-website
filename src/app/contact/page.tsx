'use client';
import React from 'react';
import type { Metadata } from "next";
import { Card, Row, Col, Image, Typography, Space } from 'antd';
import '@ant-design/v5-patch-for-react-19';

const { Title } = Typography;

export const metadata: Metadata = {
    title: 'Contact Us',
    description: 'Get in touch with Long Creek Haven Care Home',
}

const ContactUs= () => {
    return (
        <Card>
            <Row gutter={[16, 16]} style={{ marginTop: "20px", padding: "0 20px" }}>
                <Col xl={12}>
                    <Image
                        src="/assets/care_home_front_3x2.png"
                        alt="Front view of the care home"
                        width="100%"
                        preview={false}
                    />
                </Col>
                <Col xl={12}>
                    <Card style={{ boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)" }}>
                        <Space direction="vertical" size='large' style={{ width: '100%' }}>
                            <Title level={1} style={{ textAlign: 'right'}}>We would like to hear from you!</Title>
                            <Title level={3}>Email us at: <a href="mailto:longcreekhavencarehome@gmail.com">longcreekhavencarehome@gmail.com</a></Title>
                            <Title level={3}>Call us at: 916-555-1234</Title>
                            <Title level={3}>Visit us at: 1415 Long Creek Way, Roseville, CA 95678</Title>
                        </Space>
                    </Card>
                </Col>
            </Row>
        </Card>
    )
}

export default ContactUs;