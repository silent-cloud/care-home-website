'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Alert, Button, Card, Form, Input, Spin, Typography } from 'antd';
import { LockOutlined } from '@ant-design/icons';
import type { AuthChangeEvent, Session } from '@supabase/supabase-js';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';

const { Title, Text } = Typography;

const ResetPasswordPage = () => {
    const [isCheckingRecovery, setIsCheckingRecovery] = useState(true);
    const [hasRecoverySession, setHasRecoverySession] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [passwordUpdated, setPasswordUpdated] = useState(false);

    useEffect(() => {
        let isMounted = true;
        let recoveryAuthorized = false;
        let accessCheckTimeout: ReturnType<typeof setTimeout> | undefined;
        let supabase: ReturnType<typeof createSupabaseBrowserClient>;

        try {
            supabase = createSupabaseBrowserClient();
        } catch (error) {
            console.error('Unable to initialize Supabase authentication:', error);
            setIsCheckingRecovery(false);
            return () => {
                isMounted = false;
            };
        }

        const { data: { subscription } } = supabase.auth.onAuthStateChange((
            event: AuthChangeEvent,
            session: Session | null,
        ) => {
            if (event === 'PASSWORD_RECOVERY' && session) {
                recoveryAuthorized = true;
                setHasRecoverySession(true);
                setIsCheckingRecovery(false);
            }
        });

        void supabase.auth.initialize().then(({ error }: { error: Error | null }) => {
            if (!isMounted) {
                return;
            }

            if (error) {
                console.error('Unable to verify the Supabase recovery link:', error);
                setIsCheckingRecovery(false);
                return;
            }

            if (!recoveryAuthorized) {
                accessCheckTimeout = setTimeout(() => {
                    if (isMounted && !recoveryAuthorized) {
                        setIsCheckingRecovery(false);
                    }
                }, 0);
            }
        }).catch((error: unknown) => {
            if (isMounted) {
                console.error('Unable to verify the Supabase recovery link:', error);
                setIsCheckingRecovery(false);
            }
        });

        return () => {
            isMounted = false;
            subscription.unsubscribe();
            if (accessCheckTimeout) {
                clearTimeout(accessCheckTimeout);
            }
        };
    }, []);

    const handleSubmit = async (values: { password: string }) => {
        setIsSubmitting(true);
        setErrorMessage(null);

        try {
            const { error } = await createSupabaseBrowserClient().auth.updateUser({
                password: values.password,
            });

            if (error) {
                throw error;
            }

            setPasswordUpdated(true);
        } catch (error) {
            setErrorMessage(
                error instanceof Error ? error.message : 'Unable to update your password. Request a new reset link and try again.',
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!isCheckingRecovery && !hasRecoverySession) {
        notFound();
    }

    return (
        <main className="reset-password-page">
            <Card className="reset-password-card" variant="borderless">
                <div className="reset-password-heading">
                    <span className="login-heading-mark" aria-hidden="true" />
                    <Title level={1}>
                        {passwordUpdated
                            ? 'Password updated'
                            : isCheckingRecovery
                                ? 'Verifying reset link'
                                : 'Choose a new password'}
                    </Title>
                    <Text>
                        {passwordUpdated
                            ? 'Your password has been changed. You can now sign in with your new password.'
                            : isCheckingRecovery
                                ? 'Please wait while we verify your reset link.'
                                : 'Enter a new password for your account.'}
                    </Text>
                </div>
                {isCheckingRecovery ? (
                    <div className="reset-password-loading">
                        <Spin size="large" />
                    </div>
                ) : passwordUpdated ? (
                    <Alert
                        title="Password reset complete"
                        description={<Link href="/login">Continue to sign in</Link>}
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
                            label="New password"
                            name="password"
                            rules={[
                                { required: true, message: 'Please enter a new password.' },
                                { min: 8, message: 'Password must be at least 8 characters.' },
                            ]}
                        >
                            <Input.Password
                                autoComplete="new-password"
                                placeholder="Enter a new password"
                                size="large"
                                prefix={<LockOutlined />}
                            />
                        </Form.Item>
                        <Form.Item
                            label="Confirm new password"
                            name="confirmPassword"
                            dependencies={['password']}
                            rules={[
                                { required: true, message: 'Please confirm your new password.' },
                                ({ getFieldValue }) => ({
                                    validator(_, value) {
                                        if (!value || getFieldValue('password') === value) {
                                            return Promise.resolve();
                                        }
                                        return Promise.reject(new Error('Passwords do not match.'));
                                    },
                                }),
                            ]}
                        >
                            <Input.Password
                                autoComplete="new-password"
                                placeholder="Confirm your new password"
                                size="large"
                                prefix={<LockOutlined />}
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
                            Update password
                        </Button>
                    </Form>
                )}
                {hasRecoverySession && !passwordUpdated && (
                    <div className="reset-password-footer">
                        <Link href="/login">Back to sign in</Link>
                    </div>
                )}
            </Card>
        </main>
    );
};

export default ResetPasswordPage;
