import React from 'react';
import { Button } from 'antd';
import '@ant-design/v5-patch-for-react-19';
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