import { NavFooter } from '@/components/nav-footer';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuBadge,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { type NavItem } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import {
    CalendarCheck,
    FileText,
    Globe,
    GraduationCap,
    HelpCircle,
    Images,
    Inbox,
    LayoutGrid,
    ListTree,
    Microscope,
    Newspaper,
    NotebookPen,
    PanelsTopLeft,
    Quote,
    Settings2,
    SplitSquareHorizontal,
    Stethoscope,
} from 'lucide-react';
import AppLogo from './app-logo';

const groups: { label: string; items: (NavItem & { badgeKey?: string })[] }[] = [
    { label: 'Overview', items: [{ title: 'Dashboard', url: '/admin', icon: LayoutGrid }] },
    {
        label: 'Website',
        items: [
            { title: 'Pages', url: '/admin/pages', icon: FileText },
            { title: 'Menus', url: '/admin/menus', icon: ListTree },
            { title: 'Header & Footer', url: '/admin/settings/header', icon: PanelsTopLeft },
        ],
    },
    {
        label: 'Content',
        items: [
            { title: 'Conditions', url: '/admin/c/services', icon: Stethoscope },
            { title: 'News', url: '/admin/c/news', icon: Newspaper },
            { title: 'Articles', url: '/admin/c/articles', icon: GraduationCap },
            { title: 'Research papers', url: '/admin/c/publications', icon: Microscope },
            { title: 'Blog', url: '/admin/c/blog', icon: NotebookPen },
            { title: 'FAQs', url: '/admin/c/faqs', icon: HelpCircle },
            { title: 'Testimonials', url: '/admin/c/testimonials', icon: Quote },
            { title: 'Before & after', url: '/admin/c/cases', icon: SplitSquareHorizontal },
            { title: 'Media library', url: '/admin/media', icon: Images },
        ],
    },
    {
        label: 'Clinic',
        items: [
            { title: 'Inbox', url: '/admin/messages', icon: Inbox, badgeKey: 'unread' },
            { title: 'Online booking', url: '/admin/booking', icon: CalendarCheck },
            { title: 'Site settings', url: '/admin/settings/site', icon: Settings2 },
        ],
    },
];

const footerNavItems: NavItem[] = [{ title: 'View website', url: '/en', icon: Globe }];

export function AppSidebar() {
    const page = usePage<{ cms?: { unread?: number } }>();
    const path = page.url.split('?')[0];
    const isActive = (url: string) =>
        url === '/admin'
            ? path === '/admin'
            : path.startsWith(url) || (url.includes('/settings/') && path.startsWith('/admin/settings') && url.endsWith(path.split('/').pop()!));

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href="/admin" prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                {groups.map((g) => (
                    <SidebarGroup key={g.label} className="px-2 py-0">
                        <SidebarGroupLabel>{g.label}</SidebarGroupLabel>
                        <SidebarMenu>
                            {g.items.map((item) => (
                                <SidebarMenuItem key={item.title}>
                                    <SidebarMenuButton asChild isActive={isActive(item.url)} tooltip={item.title}>
                                        <Link href={item.url} prefetch>
                                            {item.icon && <item.icon />}
                                            <span>{item.title}</span>
                                        </Link>
                                    </SidebarMenuButton>
                                    {item.badgeKey && !!page.props.cms?.unread && <SidebarMenuBadge>{page.props.cms.unread}</SidebarMenuBadge>}
                                </SidebarMenuItem>
                            ))}
                        </SidebarMenu>
                    </SidebarGroup>
                ))}
            </SidebarContent>

            <SidebarFooter>
                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
