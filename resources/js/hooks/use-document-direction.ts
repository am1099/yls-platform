import { usePage } from '@inertiajs/react';
import { useEffect } from 'react';

type DirectionProps = {
    locale: string;
    direction: 'ltr' | 'rtl';
};

export function useDocumentDirection(): void {
    const { locale, direction } = usePage().props as DirectionProps;

    useEffect(() => {
        document.documentElement.lang = locale;
        document.documentElement.dir = direction;
    }, [locale, direction]);
}
