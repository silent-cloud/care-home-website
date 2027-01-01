'use client';

import { createBrowserClient } from '@supabase/ssr';
import type { Database } from '@/app/toolkit/lib/database.types';

let supabaseClient: ReturnType<typeof createBrowserClient<Database>> | undefined;

export const createSupabaseBrowserClient = () => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

    if (!url || !key) {
        throw new Error('Supabase authentication is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.');
    }

    if (!supabaseClient) {
        supabaseClient = createBrowserClient<Database>(url, key);
    }

    return supabaseClient;
};
