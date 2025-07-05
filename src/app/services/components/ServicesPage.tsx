'use client'
import React from 'react';
import { Button } from 'antd';
import '@ant-design/v5-patch-for-react-19';
import { Card, Row, Col, Image, Typography, Space } from 'antd';
import { Metadata } from 'next';

const { Title } = Typography;

const ServicesPage = () => {
    return (
        <Card>
            <Title level={1} style={{ textAlign: 'center' }}>Our Services</Title>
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
                            <Title level={1} style={{ textAlign: 'left' }}>Assist with Daily Living</Title>
                            <ul className={"list-disc list-inside"}>
                                <li>Assistance with bathing, dressing, grooming, and personal hygiene</li>
                                <li>Medication management and reminders</li>
                                <li>Meal preparation and dietary assistance</li>
                                <li>Mobility assistance and fall prevention</li>
                                <li>Housekeeping and laundry services</li>
                            </ul>
                        </Space>
                    </Card>
                </Col>
            </Row>
        </Card>
    )
}

export default ServicesPage;