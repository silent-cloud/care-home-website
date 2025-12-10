'use client'
import React from 'react';
import '@ant-design/v5-patch-for-react-19';
import { Card, Row, Col, Image, Typography, Space } from 'antd';

const { Title } = Typography;

const ServicesPage = () => {
    return (
        <div style={{ padding: '20px' }}>
            <Row gutter={[16, 16]} style={{ marginTop: "20px", padding: "0 20px" }}>
                <Col xl={12}>
                    <Row gutter={[16, 8]}>
                        <Col xl={12}>
                            <Image
                                src="/assets/bedroom2_2.png"
                                alt="Front view of the care home"
                                width="100%"
                                preview={false}
                            />
                        </Col>
                        <Col xl={12}>
                            <Image
                                src="/assets/bathroom2_2.png"
                                alt="Front view of the care home"
                                width="100%"
                                preview={false}
                            />
                        </Col>
                        <Col xl={12}>
                            <Image
                                src="/assets/dining_area2.png"
                                alt="Front view of the care home"
                                width="100%"
                                preview={false}
                            />
                        </Col>
                        <Col xl={12}>
                            <Image
                                src="/assets/living_room4x3.png"
                                alt="Front view of the care home"
                                width="100%"
                                preview={false}
                            />
                        </Col>
                    </Row>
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
        </div>
    )
}

export default ServicesPage;