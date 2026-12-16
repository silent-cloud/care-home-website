import React from 'react';
import { Metadata } from 'next';
import LoginPage from './components/LoginPage';

export const metadata: Metadata = {
    title: 'Login',
    description: 'Sign in to your Long Creek Haven Care Home account',
    robots: {
        index: false,
        follow: false,
    },
}

const Login = () => {
    return <LoginPage />
}
export default Login;
