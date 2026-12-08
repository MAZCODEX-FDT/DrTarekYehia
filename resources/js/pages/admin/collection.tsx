import { SchemaForm } from '@/admin/fields';
import { collectionSchemas } from '@/admin/schemas';
import { PageHeader, pick } from '@/admin/ui';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import AppLayout from '@/layouts/app-layout';
import { Head, router } from '@inertiajs/react';
import { ExternalLink, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

export default function Collection({ collection, items }: { collection: string; items: any[] }) {
    const schema = collectionSchemas[collection];
    const [editing, setEditing] = useState<any | null>(null);
    const [q, setQ] = useState('');
    const [saving, setSaving] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    useEffect(() => {
        if (new URLSearchParams(window.location.search).get('new')) setEditing(structuredClone(schema.defaults));
    }, [schema]);

    const list = useMemo(() => {
        const n = q.toLowerCase();
        return items.filter(
            (i) =>
                !n ||
                JSON.stringify(i[schema.titleKey] ?? '')
                    .toLowerCase()
                    .includes(n),
        );
    }, [items, q, schema]);

    const save = () => {
        setSaving(true);
        const opts = {
            preserveScroll: true,
            onSuccess: () => {
                setEditing(null);
                setErrors({});
            },
            onError: (e: Record<string, string>) => setErrors(e),
            onFinish: () => setSaving(false),
        };
        if (editing.id) router.put(`/admin/c/${collection}/${editing.id}`, editing, opts);
        else router.post(`/admin/c/${collection}`, editing, opts);
    };

    return (
        <AppLayout breadcrumbs={[{ title: schema.label, href: `/admin/c/${collection}` }]}>
            <Head title={schema.label} />
            <div className="space-y-6 p-4 md:p-6">
                <PageHeader
                    title={schema.label}
                    description={schema.description}
                    actions={
                        <Button onClick={() => setEditing(structuredClone(schema.defaults))}>
                            <Plus /> New {schema.singular}
                        </Button>
                    }
                />
                <div className="relative max-w-sm">
                    <Search className="text-muted-foreground absolute top-3 left-3 size-4" />
                    <Input className="pl-9" placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} />
                </div>
                <div className="divide-y overflow-hidden rounded-xl border">
                    {list.map((item) => (
                        <div key={item.id} className="hover:bg-muted/30 flex items-center gap-4 px-4 py-3">
                            {schema.image && (
                                <div className="bg-muted size-12 shrink-0 overflow-hidden rounded-[50%_50%_50%_0]">
                                    {item[schema.image] && <img src={item[schema.image]} alt="" className="size-full object-cover" />}
                                </div>
                            )}
                            <button className="min-w-0 flex-1 text-left" onClick={() => setEditing(structuredClone(item))}>
                                <p className="truncate font-semibold">{pick(item[schema.titleKey])}</p>
                                <p className="text-muted-foreground truncate text-xs">
                                    <span dir="rtl">{pick(item[schema.titleKey], 'ar')}</span>
                                    {schema.subtitle && <> · {schema.subtitle(item)}</>}
                                </p>
                            </button>
                            {!item.is_published && <Badge variant="secondary">Hidden</Badge>}
                            {item.featured && <Badge>Featured</Badge>}
                            <div className="flex">
                                {schema.publicPath && (
                                    <Button size="icon" variant="ghost" asChild>
                                        <a href={`/en${schema.publicPath(item)}`} target="_blank">
                                            <ExternalLink />
                                        </a>
                                    </Button>
                                )}
                                <Button size="icon" variant="ghost" onClick={() => setEditing(structuredClone(item))}>
                                    <Pencil />
                                </Button>
                                <Button
                                    size="icon"
                                    variant="ghost"
                                    className="text-destructive"
                                    onClick={() =>
                                        confirm(`Delete “${pick(item[schema.titleKey])}”?`) &&
                                        router.delete(`/admin/c/${collection}/${item.id}`, { preserveScroll: true })
                                    }
                                >
                                    <Trash2 />
                                </Button>
                            </div>
                        </div>
                    ))}
                    {list.length === 0 && <p className="text-muted-foreground p-8 text-center text-sm">Nothing here yet.</p>}
                </div>
            </div>

            <Sheet open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
                <SheetContent className="w-full overflow-y-auto sm:max-w-2xl">
                    <SheetHeader>
                        <SheetTitle>{editing?.id ? `Edit ${schema.singular}` : `New ${schema.singular}`}</SheetTitle>
                    </SheetHeader>
                    {editing && (
                        <div className="space-y-6 px-6 pt-2">
                            {Object.keys(errors).length > 0 && (
                                <div className="bg-destructive/10 text-destructive rounded-lg p-3 text-sm">{Object.values(errors).join(' ')}</div>
                            )}
                            <SchemaForm fields={schema.fields} value={editing} onChange={setEditing} />
                            <div className="bg-background sticky bottom-0 z-10 -mx-1 flex gap-2 border-t px-1 py-4">
                                <Button onClick={save} disabled={saving}>
                                    {saving ? 'Saving…' : 'Save'}
                                </Button>
                                <Button variant="ghost" onClick={() => setEditing(null)}>
                                    Cancel
                                </Button>
                            </div>
                        </div>
                    )}
                </SheetContent>
            </Sheet>
        </AppLayout>
    );
}
