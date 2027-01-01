import type { Metadata } from 'next';
import ForgotPasswordPage from './components/ForgotPasswordPage';

export const metadata: Metadata = {
    title: 'Forgot Password',
    description: 'Request a password reset for your Long Creek Haven Care Home account',
    robots: {
        index: false,
        follow: false,
    },
};

const ForgotPassword = () => <ForgotPasswordPage />;

export default ForgotPassword;
