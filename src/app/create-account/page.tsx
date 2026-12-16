import React from 'react';
import { Metadata } from 'next';
import CreateAccountPage from './components/CreateAccountPage';

export const metadata: Metadata = {
    title: 'Create Account',
    description: 'Create a Long Creek Haven Care Home account',
    robots: {
        index: false,
        follow: false,
    },
}

const CreateAccount = () => {
    return <CreateAccountPage />
}
export default CreateAccount;
