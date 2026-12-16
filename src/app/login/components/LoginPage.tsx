'use client';

import React from 'react';
import Link from 'next/link';
import { Button, Card, Checkbox, Form, Input, Typography } from 'antd';

const { Title, Text } = Typography;

const LoginPage = () => {
    return (
        <main className="login-page">
            <Card className="login-card">
                <div className="login-heading">
                    <Title level={2}>Welcome back</Title>
                    <Text>Sign in to your account</Text>
                </div>
                <Form layout="vertical" requiredMark={false}>
                    <Form.Item
                        label="Email"
                        name="email"
                        rules={[
                            { required: true, message: 'Please enter your email address.' },
                            { type: 'email', message: 'Please enter a valid email address.' },
                        ]}
                    >
                        <Input autoComplete="email" placeholder="you@example.com" size="large" />
                    </Form.Item>
                    <Form.Item
                        label="Password"
                        name="password"
                        rules={[{ required: true, message: 'Please enter your password.' }]}
                    >
                        <Input.Password autoComplete="current-password" placeholder="Enter your password" size="large" />
                    </Form.Item>
                    <div className="login-options">
                        <Checkbox>Remember me</Checkbox>
                        <a href="mailto:longcreekhavencarehome@gmail.com?subject=Password%20reset">
                            Forgot password?
                        </a>
                    </div>
                    <Button className="login-submit" htmlType="submit" size="large" type="primary" block>
                        Sign in
                    </Button>
                </Form>
                <div className="login-footer">
                    <Text>Don&apos;t have an account?</Text>{' '}
                    <Link href="/create-account">Create account</Link>
                </div>
            </Card>
        </main>
    );
};

export default LoginPage;
