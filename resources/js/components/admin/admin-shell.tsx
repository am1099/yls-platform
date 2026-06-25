import { Link } from '@inertiajs/react';
import { Anchor } from 'lucide-react';
import type { ReactNode } from 'react';
import { AppContent } from '@/components/app-content';
import { AppShell } from '@/components/app-shell';
import { LanguageSwitcher } from '@/components/language-switcher';
import { NavMain } from '@/components/nav-main';
import type { NavSection } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarTrigger,
} from '@/components/ui/sidebar';
import { cn } from '@/lib/utils';
import type { NavItem } from '@/types';

type AdminShellProps = {
    children: ReactNode;
    navItems: NavItem[];
    navSections?: NavSection[];
    navLabel: string;
    homeHref: string;
    accentClass?: string;
    topBarExtra?: ReactNode;
};

export function AdminShell({
    children,
    navItems,
    navSections,
    navLabel,
    homeHref,
    accentClass = 'bg-yls-teal',
    topBarExtra,
}: AdminShellProps) {
    return (
        <AppShell variant="sidebar">
            <Sidebar collapsible="icon" variant="inset">
                <SidebarHeader>
                    <SidebarMenu>
                        <SidebarMenuItem>
                            <SidebarMenuButton size="lg" asChild>
                                <Link href={homeHref}>
                                    <div
                                        className={cn(
                                            'flex size-8 items-center justify-center rounded-lg text-white',
                                            accentClass,
                                        )}
                                    >
                                        <Anchor
                                            className="size-4"
                                            aria-hidden
                                        />
                                    </div>
                                    <div className="grid flex-1 text-start text-sm leading-tight">
                                        <span className="truncate font-semibold">
                                            Yacht Leisure
                                        </span>
                                        <span className="truncate text-xs text-muted-foreground">
                                            {navLabel}
                                        </span>
                                    </div>
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    </SidebarMenu>
                </SidebarHeader>

                <SidebarContent>
                    <NavMain
                        items={navItems}
                        sections={navSections}
                        groupLabel={navLabel}
                    />
                </SidebarContent>

                <SidebarFooter>
                    <NavUser />
                </SidebarFooter>
            </Sidebar>

            <AppContent variant="sidebar" className="overflow-x-hidden">
                <header className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-sidebar-border/50 px-4 md:px-6">
                    <div className="flex items-center gap-2">
                        <SidebarTrigger className="-ms-1" />
                        <p className="hidden text-sm text-muted-foreground sm:block">
                            {navLabel}
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        {topBarExtra}
                        <LanguageSwitcher />
                    </div>
                </header>
                <div className="flex-1 p-4 md:p-6">{children}</div>
            </AppContent>
        </AppShell>
    );
}
