import React from 'react';
import type { Metadata } from "next";
import AboutUsPage from './components/AboutUsPage';

export const metadata: Metadata = {
    title: 'About',
    description: 'Learn more about Long Creek Haven Care Home',
}

const AboutUs = () => {
    return <AboutUsPage />
}

export default AboutUs;