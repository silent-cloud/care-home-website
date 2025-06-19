'use client';
import React from 'react';
import type { Metadata } from "next";
import { Card, Row, Col, Image, Typography, Space } from 'antd';
import '@ant-design/v5-patch-for-react-19';
import AboutUsPage from './components/AboutUsPage';

export const metadata: Metadata = {
    title: 'About',
    description: 'Learn more about Long Creek Haven Care Home',
}

const AboutUs = () => {
    return <AboutUsPage />
}

export default AboutUs;