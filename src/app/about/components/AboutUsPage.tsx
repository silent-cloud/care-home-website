'use client';
import React from 'react';
import { Card, Row, Col, Image, Typography, Space } from 'antd';

const { Title, Text } = Typography;

const AboutUsPage = () => {
    return (
        <main className="page-container">
            <Space orientation="vertical" size='large' style={{ width: '100%' }}>
                <Card>
                    <Space orientation="vertical" size='large' style={{ width: '100%' }}>
                        <Title level={1} style={{ textAlign: 'center' }}>Our Mission</Title>
                        <Text className="page-copy">
                            At <b>Long Creek Haven Care Home</b>, our goal is to be one of the unique outstanding facilities of its kind in Northern California. 
                            Our primary purpose of our program is to provide the utmost level of individual care, safety, and comfort for our residents. We 
                            are driven to make our residents feel at home and protected in a safe environment, where their needs are met or exceeded. We promote 
                            an encourage home like spirit atmosphere where they can feel free to mingle and develop lasting friendships. We are committed in 
                            preserving the dignity of each invididual with respect in meeting their physical, emotional, and social needs.
                        </Text>
                        <Text className="page-copy">
                            Our residents are encourages to maintain a lifestyle that supports their self-esteem and sense of well being. All staff work to encourage 
                            a resident&apos;s desire to participate and engage in activities, and to look forward to each new day. We seek to simulate physical and mental 
                            capabilities, working to reorganize the unique ways required for each resident to thrive in their environment. To this end, our care team 
                            works with residents to find common group interests as well as individual interests and desires. Residents are provided with a variety of
                            interesting and generally challenging activities to fulfill both mental, physical, and spiritual needs.
                        </Text>
                    </Space>
                </Card>
                <Row gutter={[24, 24]}>
                    <Col xs={24} lg={12}>
                        <Card style={{ height: '100%' }}>
                            <Space orientation="vertical" size='large' style={{ alignItems: 'center', width: '100%' }}>
                                <Title level={1} style={{ textAlign: 'center'}}>Lita D. Salva, Administrator</Title>
                                <Image
                                    src="/assets/lita_picture.jpg"
                                    alt="Picture of Lita, the owner of Long Creek Haven Care Home"
                                    preview={false}
                                    className="site-image"
                                    style={{ maxWidth: '100%' }}
                                />
                                <div style={{ padding: '2%' }}>
                                    <Text className="page-copy">
                                        Lita D. Salva is the Administrator of the Long Creek Haven Care Home. 
                                        She has over 20 years of experience in the healthcare field, with a focus on senior care. 
                                        She is dedicated to providing the highest quality of care and ensuring that each resident feels at home.
                                        She graduated from Northern Luzon Adventist College in the Philippines with a Bachelor of Science in Nursing.

                                        Lita is a licensed CNA in the state of California and has worked in various nursing homes.
                                        Her passion for helping others led her to open Long Creek Haven Care Home, where she can provide personalized care in a home-like environment.
                                    </Text>
                                </div>
                            </Space>
                        </Card>
                    </Col>
                    <Col xs={24} lg={12}>
                        <Card style={{ height: '100%' }}>
                            <Space orientation="vertical" size='large' style={{ alignItems: 'center', width: '100%' }}>
                                <Title level={1} style={{ textAlign: 'center'}}>License</Title>
                                <Image
                                    src="/assets/business_license_scaled.png"
                                    alt="License of Long Creek Haven Care Home"
                                />
                            </Space>
                        </Card>
                    </Col>
                </Row>
            </Space>
        </main>
    )
}
export default AboutUsPage;