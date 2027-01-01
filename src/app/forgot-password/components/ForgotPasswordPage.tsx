'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Alert, Button, Card, Form, Input, Typography } from 'antd';
import { MailOutlined } from '@ant-design/icons';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';

const { Title, Text } = Typography;

const ForgotPasswordPage = () => {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [requestSent, setRequestSent] = useState(false);

    const handleSubmit = async (values: { email: string }) => {
        setIsSubmitting(true);
        setErrorMessage(null);

        try {
            const callbackPath = window.careHomeDesktop
                ? '/auth/desktop-callback'
                : '/auth/callback';
            const { error } = await createSupabaseBrowserClient().auth.resetPasswordForEmail(
                values.email.trim(),
                { redirectTo: `${window.location.origin}${callbackPath}` },
            );

            if (error) {
                throw error;
            }

            setRequestSent(true);
        } catch (error) {
            console.error('Unable to request a password reset:', error);
            setErrorMessage('Unable to request a password reset. Please try again later.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <main className="reset-password-page">
            <Card className="reset-password-card" variant="borderless">
                <div className="reset-password-heading">
                    <span className="login-heading-mark" aria-hidden="true" />
                    <Title level={1}>Forgot your password?</Title>
                    <Text>Enter your email address to request a password reset link.</Text>
                </div>
                {requestSent ? (
                    <Alert
                        title="Check your email"
                        description="If an account exists for that email address, you will receive a reset link. Open it on this device; browser requests must use the same browser."
                        type="success"
                        showIcon
                    />
                ) : (
                    <Form
                        layout="vertical"
                        requiredMark={false}
                        className="reset-password-form"
                        onFinish={handleSubmit}
                    >
                        {errorMessage && (
                            <Alert
                                className="reset-password-error"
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
                        <Button
                            className="reset-password-submit"
                            htmlType="submit"
                            size="large"
                            type="primary"
                            block
                            loading={isSubmitting}
                        >
                            Send reset link
                        </Button>
                    </Form>
                )}
                <div className="reset-password-footer">
                    <Link href="/login">Back to sign in</Link>
                </div>
            </Card>
        </main>
    );
};

export default ForgotPasswordPage;
