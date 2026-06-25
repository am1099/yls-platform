import type { Auth } from '@/types/auth';

declare module 'react' {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    interface InputHTMLAttributes<T> {
        passwordrules?: string;
    }
}

declare module '@inertiajs/core' {
    export interface InertiaConfig {
        sharedPageProps: {
            name: string;
            locale: string;
            direction: 'ltr' | 'rtl';
            auth: Auth;
            tenant: {
                id: number;
                name: string;
                slug: string;
            } | null;
            flash: {
                success?: string;
                error?: string;
            };
            sidebarOpen: boolean;
            [key: string]: unknown;
        };
    }
}
