import React from 'react';
import type { Metadata } from "next";
import AboutUsPage from './components/AboutUsPage';

export const metadata: Metadata = {
    title: 'About Our Roseville Care Home',
    description: 'Learn about the mission, administrator, and home-like environment at Long Creek Haven Care Home in Roseville, California.',
    alternates: {
        canonical: '/about',
    },
}

const AboutUs = () => {
    return <AboutUsPage />
}

export default AboutUs;