'use client'
import React from 'react';
import type { Metadata } from "next";
import { Button } from 'antd';
import '@ant-design/v5-patch-for-react-19';

export const metadata: Metadata = {
    title: 'FAQ',
    description: 'Frequently Asked Questions about Long Creek Haven Care Home and care homes',
}

const FAQPage = () => {
    return (
        <div className="App">
            <Button type="primary">Button</Button>
        </div>
    )
}

export default FAQPage;