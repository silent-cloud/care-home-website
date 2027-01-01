import { useCallback } from 'react';
import { useRouter } from 'next/navigation';

export function useToolkitNavigate() {
    const router = useRouter();

    return useCallback((path: string, options?: { replace?: boolean }) => {
        const destination = path === '/login'
            ? '/login'
            : path === '/dashboard'
                ? '/toolkit'
                : `/toolkit${path}`;

        if (options?.replace) {
            router.replace(destination);
        } else {
            router.push(destination);
        }
    }, [router]);
}
