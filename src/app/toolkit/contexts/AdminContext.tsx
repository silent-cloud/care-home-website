import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useRef,
    useState,
    type PropsWithChildren,
} from 'react';
import type { User } from '@supabase/supabase-js';
import type { Database } from '../lib/database.types';
import { getSupabase } from '../lib/supabase';

type EmployeeProfile = Pick<
    Database['public']['Tables']['employees']['Row'],
    'first_name' | 'last_name' | 'email' | 'job_title' | 'is_active'
>;

type AdminContextValue = {
    user: User | null;
    employee: EmployeeProfile | null;
    displayName: string;
    initials: string;
    roleLabel: string;
    isAdmin: boolean;
    isLoading: boolean;
    error: string | null;
    refresh: () => Promise<void>;
    signOut: () => Promise<void>;
};

const AdminContext = createContext<AdminContextValue | null>(null);

export function AdminProvider({ children }: PropsWithChildren) {
    const [user, setUser] = useState<User | null>(null);
    const [employee, setEmployee] = useState<EmployeeProfile | null>(null);
    const [isAdmin, setIsAdmin] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const authUserIdRef = useRef<string | null>(null);
    const loadIdRef = useRef(0);

    const loadAccount = useCallback(async (authUserId: string) => {
        const loadId = ++loadIdRef.current;
        const isCurrentLoad = () => loadIdRef.current === loadId;
        try {
            const {
                data: { user: verifiedUser },
                error: authError,
            } = await getSupabase().auth.getUser();

            if (authError) {
                throw authError;
            }

            if (!isCurrentLoad()) {
                return;
            }

            if (
                !verifiedUser ||
                verifiedUser.id !== authUserId
            ) {
                if (isCurrentLoad()) {
                    setUser(null);
                    setEmployee(null);
                    setIsAdmin(false);
                }
                return;
            }

            setError(null);
            setUser(verifiedUser);

            const [employeeResult, roleResult] = await Promise.all([
                getSupabase()
                    .from('employees')
                    .select('first_name, last_name, email, job_title, is_active')
                    .eq('user_id', verifiedUser.id)
                    .maybeSingle(),
                getSupabase()
                    .from('user_roles')
                    .select('is_admin')
                    .eq('user_id', verifiedUser.id)
                    .maybeSingle(),
            ]);

            if (employeeResult.error) {
                throw employeeResult.error;
            }
            if (roleResult.error) {
                throw roleResult.error;
            }
            if (!isCurrentLoad()) {
                return;
            }

            setEmployee(employeeResult.data);
            setIsAdmin(roleResult.data?.is_admin === true);
        } catch (loadError) {
            console.error(
                'Could not load signed-in employee details:',
                loadError,
            );
            if (isCurrentLoad()) {
                setEmployee(null);
                setIsAdmin(false);
                setError(
                    'Account details could not be loaded. Please try again or contact support.',
                );
            }
        } finally {
            if (isCurrentLoad()) {
                setIsLoading(false);
            }
        }
    }, []);

    const refresh = useCallback(async () => {
        if (!authUserIdRef.current) {
            throw new Error('No signed-in user is available to refresh.');
        }
        await loadAccount(authUserIdRef.current);
    }, [loadAccount]);

    useEffect(() => {
        let active = true;
        let unsubscribe: (() => void) | undefined;

        void Promise.resolve().then(() => {
            if (!active) return;
            const { data: { subscription } } = getSupabase().auth.onAuthStateChange((_event, session) => {
                const nextUserId = session?.user.id ?? null;
                if (nextUserId === authUserIdRef.current) {
                    if (!nextUserId) setIsLoading(false);
                    return;
                }

                authUserIdRef.current = nextUserId;
                loadIdRef.current += 1;
                setUser(null);
                setEmployee(null);
                setIsAdmin(false);
                setError(null);
                setIsLoading(Boolean(nextUserId));
                if (nextUserId) {
                    setTimeout(() => {
                        if (active && authUserIdRef.current === nextUserId) {
                            void loadAccount(nextUserId);
                        }
                    }, 0);
                }
            });
            unsubscribe = () => subscription.unsubscribe();
        }).catch((authError: unknown) => {
            console.error('Could not initialize authentication:', authError);
            if (active) {
                setError('Authentication could not be initialized. Please contact support.');
                setIsLoading(false);
            }
        });

        return () => {
            active = false;
            authUserIdRef.current = null;
            loadIdRef.current += 1;
            unsubscribe?.();
        };
    }, [loadAccount]);

    const signOut = useCallback(async () => {
        const { error: signOutError } = await getSupabase().auth.signOut();
        if (signOutError) {
            throw signOutError;
        }
    }, []);

    const displayName =
        [employee?.first_name, employee?.last_name].filter(Boolean).join(' ') ||
        user?.email ||
        'Care team member';
    const initials =
        [employee?.first_name?.[0], employee?.last_name?.[0]]
            .filter(Boolean)
            .join('')
            .toUpperCase() ||
        user?.email?.[0]?.toUpperCase() ||
        'U';
    const roleLabel = isAdmin
        ? 'Administrator'
        : employee?.job_title || 'Care team member';

    const value = useMemo(
        () => ({
            user,
            employee,
            displayName,
            initials,
            roleLabel,
            isAdmin,
            isLoading,
            error,
            refresh,
            signOut,
        }),
        [
            user,
            employee,
            displayName,
            initials,
            roleLabel,
            isAdmin,
            isLoading,
            error,
            refresh,
            signOut,
        ],
    );

    return (
        <AdminContext.Provider value={value}>{children}</AdminContext.Provider>
    );
}

export function useAdminContext() {
    const context = useContext(AdminContext);
    if (!context) {
        throw new Error(
            'useAdminContext must be used within an AdminProvider.',
        );
    }

    return context;
}
