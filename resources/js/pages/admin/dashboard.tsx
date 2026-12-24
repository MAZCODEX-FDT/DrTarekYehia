import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight,
    FileText,
    GraduationCap,
    HelpCircle,
    Images,
    Inbox,
    ListTree,
    Microscope,
    Newspaper,
    NotebookPen,
    PanelsTopLeft,
    Quote,
    Stethoscope,
} from 'lucide-react';

interface Props {
    counts: Record<string, number>;
    messages: { id: number; name: string; phone: string; subject: string | null; created_at: string; read_at: string | null }[];
    recent: { type: string; title: string; href: string; updated_at: string }[];
}

const stats = [
    { key: 'pages', label: 'Pages', icon: FileText, href: '/admin/pages' },
    { key: 'services', label: 'Conditions', icon: Stethoscope, href: '/admin/c/services' },
    { key: 'news', label: 'News', icon: Newspaper, href: '/admin/c/news' },
    { key: 'articles', label: 'Articles', icon: GraduationCap, href: '/admin/c/articles' },
    { key: 'publications', label: 'Research papers', icon: Microscope, href: '/admin/c/publications' },
    { key: 'blog', label: 'Blog', icon: NotebookPen, href: '/admin/c/blog' },
    { key: 'faqs', label: 'FAQs', icon: HelpCircle, href: '/admin/c/faqs' },
    { key: 'testimonials', label: 'Testimonials', icon: Quote, href: '/admin/c/testimonials' },
    { key: 'media', label: 'Uploads', icon: Images, href: '/admin/media' },
];

const quick = [
    { label: 'Edit the home page', href: '/admin/pages/1/edit', icon: FileText },
    { label: 'Change menu links', href: '/admin/menus', icon: ListTree },
    { label: 'Edit header & footer', href: '/admin/settings/header', icon: PanelsTopLeft },
    { label: 'Add news', href: '/admin/c/news?new=1', icon: Newspaper },
    { label: 'Write an article', href: '/admin/c/articles?new=1', icon: GraduationCap },
    { label: 'Write a blog post', href: '/admin/c/blog?new=1', icon: NotebookPen },
];

export default function Dashboard({ counts, messages, recent }: Props) {
    return (
        <AppLayout breadcrumbs={[{ title: 'Dashboard', href: '/admin' }]}>
            <Head title="Dashboard" />
            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#6dccc3] via-[#00aeef] to-[#2064b6] p-8 text-white">
                    <div className="absolute -top-16 -right-16 size-64 rounded-[50%_50%_50%_0] bg-white/15" />
                    <p className="text-sm font-semibold tracking-widest uppercase opacity-80">Website CMS</p>
                    <h1 className="mt-2 text-3xl font-bold">Welcome back</h1>
                    <p className="mt-2 max-w-xl text-white/85">
                        Edit pages, menus, the header and footer, and all bilingual content for Prof. Dr. Tarek Yehia’s website.
                    </p>
                    <div className="mt-6 flex flex-wrap gap-2">
                        <a href="/en" target="_blank" className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-[#093365]">
                            View English site
                        </a>
                        <a href="/ar" target="_blank" className="rounded-full bg-white/15 px-4 py-2 text-sm font-semibold ring-1 ring-white/40">
                            عرض الموقع العربي
                        </a>
                    </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {stats.map((s) => (
                        <Link key={s.key} href={s.href} className="group">
                            <Card className="group-hover:border-primary/40 transition group-hover:shadow-md">
                                <CardContent className="flex items-center justify-between p-5">
                                    <div>
                                        <p className="text-muted-foreground text-xs font-medium">{s.label}</p>
                                        <p className="mt-1 text-2xl font-bold">{counts[s.key] ?? 0}</p>
                                    </div>
                                    <s.icon className="text-primary size-5" />
                                </CardContent>
                            </Card>
                        </Link>
                    ))}
                </div>

                <div className="grid gap-6 lg:grid-cols-3">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">Quick actions</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                            {quick.map((q) => (
                                <Link
                                    key={q.href}
                                    href={q.href}
                                    className="hover:bg-accent flex items-center justify-between rounded-lg border px-4 py-3 text-sm font-medium"
                                >
                                    <span className="flex items-center gap-3">
                                        <q.icon className="text-primary size-4" /> {q.label}
                                    </span>
                                    <ArrowRight className="size-4 opacity-50" />
                                </Link>
                            ))}
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">Recently edited</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-1">
                            {recent.map((r, i) => (
                                <Link
                                    key={i}
                                    href={r.href}
                                    className="hover:bg-accent flex items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm"
                                >
                                    <span className="truncate">{r.title}</span>
                                    <span className="text-muted-foreground shrink-0 text-xs">{r.type}</span>
                                </Link>
                            ))}
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle className="text-base">Inbox</CardTitle>
                            <span className="bg-primary/10 text-primary rounded-full px-2 py-0.5 text-xs font-semibold">{counts.unread} new</span>
                        </CardHeader>
                        <CardContent className="space-y-1">
                            {messages.length === 0 && <p className="text-muted-foreground text-sm">No appointment requests yet.</p>}
                            {messages.map((m) => (
                                <Link
                                    key={m.id}
                                    href="/admin/messages"
                                    className="hover:bg-accent flex items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm"
                                >
                                    <span className="flex items-center gap-2 truncate">
                                        {!m.read_at && <span className="bg-primary size-2 rounded-full" />}
                                        {m.name}
                                    </span>
                                    <span className="text-muted-foreground text-xs">{new Date(m.created_at).toLocaleDateString()}</span>
                                </Link>
                            ))}
                            <Link href="/admin/messages" className="text-primary mt-2 inline-flex items-center gap-1 px-3 text-sm font-medium">
                                <Inbox className="size-4" /> Open inbox
                            </Link>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AppLayout>
    );
}
