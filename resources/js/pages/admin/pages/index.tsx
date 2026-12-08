import { PageHeader, pick } from '@/admin/ui';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { Head, Link, router } from '@inertiajs/react';
import { ExternalLink, Lock, Pencil, Plus, Trash2 } from 'lucide-react';

interface PageRow {
    id: number;
    slug: string;
    title: any;
    is_published: boolean;
    is_system: boolean;
    updated_at: string;
}

export default function PagesIndex({ pages }: { pages: PageRow[] }) {
    return (
        <AppLayout breadcrumbs={[{ title: 'Pages', href: '/admin/pages' }]}>
            <Head title="Pages" />
            <div className="space-y-6 p-4 md:p-6">
                <PageHeader
                    title="Pages"
                    description="Every page is built from sections you can add, reorder, hide and edit in English and Arabic."
                    actions={
                        <Button asChild>
                            <Link href="/admin/pages/create">
                                <Plus /> New page
                            </Link>
                        </Button>
                    }
                />
                <div className="overflow-hidden rounded-xl border">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/50 text-muted-foreground text-left text-xs uppercase">
                            <tr>
                                <th className="px-4 py-3">Page</th>
                                <th className="px-4 py-3">URL</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3">Updated</th>
                                <th className="px-4 py-3" />
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {pages.map((p) => {
                                const url = p.slug === 'home' ? '' : `/${p.slug}`;
                                return (
                                    <tr key={p.id} className="hover:bg-muted/30">
                                        <td className="px-4 py-3">
                                            <Link href={`/admin/pages/${p.id}/edit`} className="font-semibold hover:underline">
                                                {pick(p.title)}
                                            </Link>
                                            <span className="text-muted-foreground ml-2" dir="rtl">
                                                {pick(p.title, 'ar')}
                                            </span>
                                        </td>
                                        <td className="text-muted-foreground px-4 py-3 font-mono text-xs">/en{url}</td>
                                        <td className="px-4 py-3">
                                            <div className="flex gap-1">
                                                <Badge variant={p.is_published ? 'default' : 'secondary'}>
                                                    {p.is_published ? 'Published' : 'Hidden'}
                                                </Badge>
                                                {p.is_system && (
                                                    <Badge variant="outline" className="gap-1">
                                                        <Lock className="size-3" /> Core
                                                    </Badge>
                                                )}
                                            </div>
                                        </td>
                                        <td className="text-muted-foreground px-4 py-3">{new Date(p.updated_at).toLocaleString()}</td>
                                        <td className="px-4 py-3">
                                            <div className="flex justify-end gap-1">
                                                <Button size="icon" variant="ghost" asChild>
                                                    <a href={`/en${url}`} target="_blank" title="View">
                                                        <ExternalLink />
                                                    </a>
                                                </Button>
                                                <Button size="icon" variant="ghost" asChild>
                                                    <Link href={`/admin/pages/${p.id}/edit`} title="Edit">
                                                        <Pencil />
                                                    </Link>
                                                </Button>
                                                {!p.is_system && (
                                                    <Button
                                                        size="icon"
                                                        variant="ghost"
                                                        className="text-destructive"
                                                        onClick={() => confirm(`Delete “${pick(p.title)}”?`) && router.delete(`/admin/pages/${p.id}`)}
                                                    >
                                                        <Trash2 />
                                                    </Button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </AppLayout>
    );
}
