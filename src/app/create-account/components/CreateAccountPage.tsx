'use client';

import React from 'react';
import Link from 'next/link';
import { Button, Card, Checkbox, Form, Input, Typography } from 'antd';

const { Title, Text } = Typography;

const CreateAccountPage = () => {
    return (
        <main className="create-account-page">
            <Card className="create-account-card" variant='outlined'>
                <div className="create-account-heading">
                    <Title level={1}>Create your account</Title>
                    <Text>Join Long Creek Haven to manage your care home account.</Text>
                </div>
                <Form layout="vertical" requiredMark={false} className="create-account-form">
                    <div className="create-account-name-fields">
                        <Form.Item
                            label="First name"
                            name="firstName"
                            rules={[{ required: true, message: 'Please enter your first name.' }]}
                        >
                            <Input autoComplete="given-name" placeholder="First name" size="large" />
                        </Form.Item>
                        <Form.Item
                            label="Last name"
                            name="lastName"
                            rules={[{ required: true, message: 'Please enter your last name.' }]}
                        >
                            <Input autoComplete="family-name" placeholder="Last name" size="large" />
                        </Form.Item>
                    </div>
                    <Form.Item
                        label="Email address"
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
                        rules={[
                            { required: true, message: 'Please create a password.' },
                            { min: 8, message: 'Password must be at least 8 characters.' },
                        ]}
                    >
                        <Input.Password autoComplete="new-password" placeholder="Create a password" size="large" />
                    </Form.Item>
                    <Form.Item
                        label="Confirm password"
                        name="confirmPassword"
                        dependencies={['password']}
                        rules={[
                            { required: true, message: 'Please confirm your password.' },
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
                        <Input.Password autoComplete="new-password" placeholder="Confirm your password" size="large" />
                    </Form.Item>
                    <Form.Item
                        name="terms"
                        valuePropName="checked"
                        className="create-account-terms"
                        rules={[
                            {
                                validator(_, value) {
                                    return value
                                        ? Promise.resolve()
                                        : Promise.reject(new Error('Please accept the terms to continue.'));
                                },
                            },
                        ]}
                    >
                        <Checkbox>
                            I agree to the <a href="/terms">Terms of Use</a> and <a href="/privacy">Privacy Policy</a>
                        </Checkbox>
                    </Form.Item>
                    <Button className="create-account-submit" htmlType="submit" size="large" type="primary" block>
                        Create account
                    </Button>
                </Form>
                <div className="create-account-footer">
                    <Text>Already have an account?</Text>{' '}
                    <Link href="/login">Sign in</Link>
                </div>
            </Card>
        </main>
    );
};

export default CreateAccountPage;
