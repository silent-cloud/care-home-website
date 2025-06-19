import React from 'react';
import type { Metadata } from "next";
import { Button } from 'antd';
import '@ant-design/v5-patch-for-react-19';
import FAQPage from './components/FAQPage';

export const metadata: Metadata = {
    title: 'FAQ',
    description: 'Frequently Asked Questions about Long Creek Haven Care Home and care homes',
}

const FAQ = () => {
    return <FAQPage />
}

export default FAQ;