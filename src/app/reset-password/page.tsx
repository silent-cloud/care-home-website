import type { Metadata } from 'next';
import ResetPasswordPage from './components/ResetPasswordPage';

export const metadata: Metadata = {
    title: 'Reset Password',
    description: 'Choose a new password for your Long Creek Haven Care Home account',
    referrer: 'no-referrer',
    robots: {
        index: false,
        follow: false,
    },
};

const ResetPassword = () => <ResetPasswordPage />;

export default ResetPassword;
