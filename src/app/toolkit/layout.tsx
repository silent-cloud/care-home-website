import type { Metadata } from 'next';
import ToolkitAccess from './ToolkitAccess';
import './toolkit.css';

export const metadata: Metadata = {
    title: 'Care Home Toolkit',
    robots: { index: false, follow: false },
};

export default function ToolkitLayout({ children }: { children: React.ReactNode }) {
    return <ToolkitAccess>{children}</ToolkitAccess>;
}
