import React from 'react';
import { Metadata } from 'next';
import ServicesPage from './components/ServicesPage';

export const metadata: Metadata = {
    title: 'Services',
    description: 'Explore the services offered by Long Creek Haven Care Home',
}

const Services = () => {
    return <ServicesPage />
}
export default Services;