import type { ReactNode } from 'react';
import type { PublicThemePalette } from '@/lib/public-theme';
import { publicThemeById, publicThemeStyle } from '@/lib/public-theme';

type PublicThemeProviderProps = {
    palette?: Partial<PublicThemePalette> & { id?: string; palette?: string };
    children: ReactNode;
};

export function PublicThemeProvider({
    palette,
    children,
}: PublicThemeProviderProps) {
    const resolvedPalette = publicThemeById(palette?.id ?? palette?.palette);
    const mergedPalette = {
        ...resolvedPalette,
        ...palette,
        id: palette?.id ?? resolvedPalette.id,
        name: palette?.name ?? resolvedPalette.name,
    } as PublicThemePalette;

    return (
        <div
            className="min-h-full bg-public-page text-public-page-foreground"
            style={publicThemeStyle(mergedPalette)}
        >
            {children}
        </div>
    );
}
