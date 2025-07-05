'use client';
import React from 'react';
import type { Metadata } from "next";
import { Card, Row, Col, Image, Typography, Space } from 'antd';
import '@ant-design/v5-patch-for-react-19';

const { Title, Text } = Typography;

const AboutUsPage = () => {
    return (
        <Card style={{ boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)", padding: '5%' }}>
            <Space direction="vertical" size='large' style={{ width: '100%' }}>
                <Card style={{ boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)" }}>
                    <Space direction="vertical" size='large' style={{ width: '100%' }}>
                        <Title level={1} style={{ textAlign: 'center' }}>Our Mission</Title>
                        <Text style={{ fontSize: "24px", lineHeight: "1.5" }}>
                            At <b>Long Creek Haven Care Home</b>, our goal is to be on of the most outstanding facilities of its kind in Northern California.
                            The primary purpose of our program is to provide the utmost level of individual care, safety, and comfort for our residents. We
                            strive to make our residents feel at home and protected in a safe environment, where their needs are met or exceeded. We promote a
                            warm, inviting, atmosphere where they can feel free to mingle and develop lasting friendships. We are committed to preserving the dignity
                            of each invididual, while meeting their physical, emotional, and social needs.
                        </Text>
                        <Text style={{ fontSize: "24px", lineHeight: "1.5" }}>
                            Residents are encourages to maintain a lifestyle that supports their self-esteem and sense of productivity. All staff work to encourage
                            a resident's desire to participate and engage in activities, and to look forward to each new day. We seek to simulate physical and mental
                            capabilities, working to reorganize the unique ways required for each resident to thrive in their environment. To this end, our care team
                            works with residents to find common group interests as well as individual interests and desires. Residents are provided with a variety of
                            interesting and generally challenging activities to fulfill both mental and physical needs.
                        </Text>
                    </Space>
                </Card>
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
                                <Title level={1} style={{ textAlign: 'right'}}>Lita D. Salva, Administrator</Title>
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
            </Space>
        </Card>
    )
}
export default AboutUsPage;