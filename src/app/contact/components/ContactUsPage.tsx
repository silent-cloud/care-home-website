'use client';
import React from 'react';
import { Button, Card, Row, Col, Form, Image, Input, Space, Typography } from 'antd';

const { Title, Text } = Typography;

type ContactFormValues = {
    name: string;
    email: string;
    phone?: string;
    message: string;
};

const ContactUsPage = () => {
    /*
    const handleSubmit = (values: ContactFormValues) => {
        const subject = `Website message from ${values.name}`;
        const body = [
            `Name: ${values.name}`,
            `Email: ${values.email}`,
            `Phone: ${values.phone || 'Not provided'}`,
            '',
            values.message,
        ].join('\n');

        window.location.href = `mailto:longcreekhavencarehome@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    };
    */

    return (
        <main className="page-container">
            <Row className="contact-row" gutter={[24, 24]}>
                <Col className="contact-image-column" xs={24} lg={12}>
                    <div className="contact-image-card">
                        <Image
                            src="/assets/care_home_front_3x2.png"
                            alt="Front view of the care home"
                            width="100%"
                            preview={false}
                            className="site-image"
                        />
                    </div>
                </Col>
                <Col className="contact-card-column" xs={24} lg={12}>
                    <Card className="contact-card">
                        <Space orientation="vertical" size='large' style={{ width: '100%' }}>
                            <Title level={1}>We would like to hear from you!</Title>
                            <Title level={3}>Email us at: <a href="mailto:longcreekhavencarehome@gmail.com">longcreekhavencarehome@gmail.com</a></Title>
                            <Title level={3}>Call us at: 916-772-6224</Title>
                            <Title level={3}>Fax us at: 916-772-0339</Title>
                            <Title level={3}>Visit us at: 1415 Long Creek Way, Roseville, CA 95747</Title>
                        </Space>
                    </Card>
                </Col>
            </Row>
            <Card className="contact-form-card">
                <div className="contact-form-heading">
                    <Title level={2}>Send us a message</Title>
                    <Text>Your default email app will open with your message ready to send.</Text>
                </div>
                <Form target="_blank" layout="vertical" action="https://formsubmit.co/longcreekhavencarehome@gmail.com" method="POST">
                    <Row gutter={[16, 0]}>
                        <Col xs={24} md={12}>
                            <Form.Item
                                label="Your name"
                                name="name"
                                rules={[{ required: true, message: 'Please enter your name.' }]}
                            >
                                <Input autoComplete="name" maxLength={100} placeholder="Name" size="large" />
                            </Form.Item>
                        </Col>
                        <Col xs={24} md={12}>
                            <Form.Item
                                label="Email address"
                                name="email"
                                rules={[
                                    { required: true, message: 'Please enter your email address.' },
                                    { type: 'email', message: 'Please enter a valid email address.' },
                                ]}
                            >
                                <Input autoComplete="email" maxLength={254} placeholder="you@example.com" size="large" />
                            </Form.Item>
                        </Col>
                        <Col xs={24}>
                            <Form.Item label="Phone number (optional)" name="phone">
                                <Input autoComplete="tel" maxLength={30} placeholder="Phone number" size="large" />
                            </Form.Item>
                        </Col>
                        <Col xs={24}>
                            <Form.Item
                                label="Message"
                                name="message"
                                rules={[
                                    { required: true, message: 'Please enter a message.' },
                                    { max: 2000, message: 'Please keep your message under 2,000 characters.' },
                                ]}
                            >
                                <Input.TextArea maxLength={2000} placeholder="What would you like to discuss?" rows={6} showCount />
                            </Form.Item>
                        </Col>
                    </Row>
                    <Button htmlType="submit" size="large" type="primary">
                        Send
                    </Button>
                </Form>
            </Card>
        </main>
    )
}

export default ContactUsPage;