'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Alert, Button, ConfigProvider, Spin, message } from 'antd';
import { AdminProvider, useAdminContext } from './contexts/AdminContext';

function ToolkitGuard({ children }: { children: React.ReactNode }) {
    const { user, employee, isAdmin, isLoading, error, signOut } = useAdminContext();
    const pathname = usePathname();
    const router = useRouter();
    const needsAdmin = pathname.startsWith('/toolkit/employees')
        || pathname === '/toolkit/residents/new'
        || /^\/toolkit\/residents\/[^/]+\/edit$/.test(pathname);

    useEffect(() => {
        if (!isLoading && !user && !error) {
            router.replace('/login');
        } else if (!isLoading && user && employee?.is_active && !error && needsAdmin && !isAdmin) {
            router.replace('/toolkit');
        }
    }, [employee, error, isAdmin, isLoading, needsAdmin, router, user]);

    if (isLoading || (!user && !error)) {
        return <div className="empty-state"><Spin /><div>Loading your account...</div></div>;
    }

    if (error) {
        return <Alert type="error" showIcon title="Your account could not be verified" description={error} />;
    }

    if (!employee?.is_active) {
        return (
            <Alert
                type="error"
                showIcon
                title="Toolkit access unavailable"
                description="An active employee account is required. Contact an administrator for access."
                action={<Button onClick={() => void signOut().catch((signOutError: unknown) => {
                    console.error('Could not sign out:', signOutError);
                    message.error('You could not be signed out. Please try again.');
                })}>Sign out</Button>}
            />
        );
    }

    if (needsAdmin && !isAdmin) {
        return <div className="empty-state"><Spin /><div>Checking administrator access...</div></div>;
    }

    return children;
}

export default function ToolkitAccess({ children }: { children: React.ReactNode }) {
    return (
        <div className="toolkit-root">
            <ConfigProvider theme={{ token: { fontFamily: 'Lexend, "Segoe UI", sans-serif', colorPrimary: '#355a3b', colorInfo: '#355a3b', colorSuccess: '#547756', colorWarning: '#b97749', colorTextBase: '#26342a', colorBgLayout: '#f7f8f4', borderRadius: 12 } }}>
                <AdminProvider>
                    <ToolkitGuard>{children}</ToolkitGuard>
                </AdminProvider>
            </ConfigProvider>
        </div>
    );
}
