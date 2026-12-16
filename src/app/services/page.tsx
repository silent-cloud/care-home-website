import React from 'react';
import { Metadata } from 'next';
import ServicesPage from './components/ServicesPage';

export const metadata: Metadata = {
    title: 'Care Services',
    description: 'Explore personalized daily living assistance, medication support, meal preparation, mobility help, and housekeeping at Long Creek Haven Care Home in Roseville, CA.',
    alternates: {
        canonical: '/services',
    },
}

const Services = () => {
    return <ServicesPage />
}
export default Services;