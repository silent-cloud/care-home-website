import React from 'react';
import type { Metadata } from "next";
import ContactUsPage from './components/ContactUsPage';

export const metadata: Metadata = {
    title: 'Contact & Schedule a Tour',
    description: 'Contact Long Creek Haven Care Home in Roseville, CA by phone, email, or message to ask questions or schedule a visit.',
    alternates: {
        canonical: '/contact',
    },
}

const ContactUs = () => {
    return <ContactUsPage />
}

export default ContactUs;