'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Alert, Button, Card, Checkbox, Form, Input, Typography } from 'antd';
import { LockOutlined, MailOutlined } from '@ant-design/icons';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';

const { Title, Text } = Typography;

const LoginPage = () => {
    const router = useRouter();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const handleSubmit = async (values: { email: string; password: string }) => {
        setIsSubmitting(true);
        setErrorMessage(null);

        try {
            const { error } = await createSupabaseBrowserClient().auth.signInWithPassword({
                email: values.email,
                password: values.password,
            });

            if (error) {
                throw error;
            }

            router.replace('/');
            router.refresh();
        } catch (error) {
            setErrorMessage(
                error instanceof Error ? error.message : 'Unable to sign in. Please try again.',
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <main className="login-page">
            <Card className="login-card" variant="borderless">
                <div className="login-panel">
                    <div className="login-image-panel">
                        <Image
                            src="/assets/care_home_front_3x2.png"
                            alt="Long Creek Haven Care Home"
                            fill
                            sizes="(max-width: 760px) 0vw, 44vw"
                            priority
                        />
                        <div className="login-image-overlay">
                            <Image
                                src="/logo.png"
                                alt="Long Creek Haven Care Home"
                                width={180}
                                height={70}
                                className="login-brand-logo"
                            />
                            <p>Comfort, care, and connection.</p>
                        </div>
                    </div>
                    <div className="login-form-panel">
                        <div className="login-heading">
                            <span className="login-heading-mark" aria-hidden="true" />
                            <Title level={1}>Welcome back</Title>
                            <Text>Sign in to continue to your account</Text>
                        </div>
                        <Form
                            layout="vertical"
                            requiredMark={false}
                            className="login-form"
                            onFinish={handleSubmit}
                        >
                            {errorMessage && (
                                <Alert
                                    className="login-error"
                                    title={errorMessage}
                                    type="error"
                                    showIcon
                                />
                            )}
                            <Form.Item
                                label="Email address"
                                name="email"
                                rules={[
                                    { required: true, message: 'Please enter your email address.' },
                                    { type: 'email', message: 'Please enter a valid email address.' },
                                ]}
                            >
                                <Input
                                    autoComplete="email"
                                    placeholder="you@example.com"
                                    size="large"
                                    prefix={<MailOutlined />}
                                />
                            </Form.Item>
                            <Form.Item
                                label="Password"
                                name="password"
                                rules={[{ required: true, message: 'Please enter your password.' }]}
                            >
                                <Input.Password
                                    autoComplete="current-password"
                                    placeholder="Enter your password"
                                    size="large"
                                    prefix={<LockOutlined />}
                                />
                            </Form.Item>
                            <div className="login-options">
                                <Checkbox>Remember me</Checkbox>
                                <a href="mailto:longcreekhavencarehome@gmail.com?subject=Password%20reset">
                                    Forgot password?
                                </a>
                            </div>
                            <Button
                                className="login-submit"
                                htmlType="submit"
                                size="large"
                                type="primary"
                                block
                                loading={isSubmitting}
                            >
                                Sign in
                            </Button>
                        </Form>
                        <div className="login-footer">
                            <Text>Don&apos;t have an account?</Text>{' '}
                            <Link href="/create-account">Create account</Link>
                        </div>
                    </div>
                </div>
            </Card>
        </main>
    );
};

export default LoginPage;
