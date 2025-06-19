'use client'
import React from 'react';
import { Button } from 'antd';
import '@ant-design/v5-patch-for-react-19';
import { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Services',
    description: 'Explore the services offered by Long Creek Haven Care Home',
}

const ServicesPage = () => {
    return (
        <div className="App">
            <Button type="primary">Button</Button>
        </div>
    )
}

export default ServicesPage;