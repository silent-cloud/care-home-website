'use client'
import React from 'react';
import { Card, Row, Col, Image, Typography, Space } from 'antd';

const { Title } = Typography;

const ServicesPage = () => {
    return (
        <main className="page-container">
            <Row gutter={[24, 24]}>
                <Col xs={24} lg={12}>
                    <Row gutter={[16, 8]}>
                        <Col xs={12}>
                            <Image
                                src="/assets/bedroom2_2.png"
                                alt="Bedroom in the care home"
                                width="100%"
                                preview={false}
                                className="site-image"
                            />
                        </Col>
                        <Col xs={12}>
                            <Image
                                src="/assets/bathroom2_2.png"
                                alt="Bathroom in the care home"
                                width="100%"
                                preview={false}
                                className="site-image"
                            />
                        </Col>
                        <Col xs={12}>
                            <Image
                                src="/assets/dining_area2.png"
                                alt="Dining area in the care home"
                                width="100%"
                                preview={false}
                                className="site-image"
                            />
                        </Col>
                        <Col xs={12}>
                            <Image
                                src="/assets/living_room4x3.png"
                                alt="Living room in the care home"
                                width="100%"
                                preview={false}
                                className="site-image"
                            />
                        </Col>
                    </Row>
                </Col>
                <Col xs={24} lg={12}>
                    <Card>
                        <Space orientation="vertical" size='large' style={{ width: '100%' }}>
                            <Title level={1} style={{ textAlign: 'left' }}>Assist with Daily Living</Title>
                            <ul className={"list-disc list-inside site-list"}>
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
        </main>
    )
}

export default ServicesPage;