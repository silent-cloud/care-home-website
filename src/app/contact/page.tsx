import React from 'react';
import type { Metadata } from "next";
import { Card, Row, Col, Image, Typography, Space } from 'antd';
import '@ant-design/v5-patch-for-react-19';
import ContactUsPage from './components/ContactUsPage';

const { Title } = Typography;

export const metadata: Metadata = {
    title: 'Contact Us',
    description: 'Get in touch with Long Creek Haven Care Home',
}

const ContactUs = () => {
    return <ContactUsPage />
}

export default ContactUs;