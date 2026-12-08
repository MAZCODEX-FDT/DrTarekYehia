import { SchemaForm, Switch } from '@/admin/fields';
import type { Field } from '@/admin/schemas';
import { BACKGROUND_FIELD, sectionSchemas } from '@/admin/schemas';
import { PageHeader, pick } from '@/admin/ui';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { cn } from '@/lib/utils';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowDown, ArrowUp, ChevronDown, Copy, ExternalLink, Eye, EyeOff, GripVertical, Plus, Save, Trash2 } from 'lucide-react';
import { useState } from 'react';

interface Section {
    type: string;
    data: Record<string, any>;
    hidden?: boolean;
}

interface PageModel {
    id?: number;
    slug: string;
    title: any;
    seo_title: any;
    seo_description: any;
    sections: Section[];
    is_published: boolean;
    is_system?: boolean;
}

const metaFields: Field[] = [
    { key: 'title', label: 'Page name', type: 'i18n' },
    { key: 'seo_title', label: 'SEO title (browser tab and Google)', type: 'i18n' },
    { key: 'seo_description', label: 'SEO description', type: 'i18nTextarea' },
];

export default function EditPage({ page }: { page: PageModel | null }) {
    const [model, setModel] = useState<PageModel>(
        page ?? {
            slug: '',
            title: { en: '', ar: '' },
            seo_title: {},
            seo_description: {},
            sections: [{ type: 'page_hero', data: structuredClone(sectionSchemas.page_hero.defaults) }],
            is_published: true,
        },
    );
    const [open, setOpen] = useState<number | null>(null);
    const [adding, setAdding] = useState(false);
    const [saving, setSaving] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [dirty, setDirty] = useState(false);

    const update = (patch: Partial<PageModel>) => {
        setModel((m) => ({ ...m, ...patch }));
        setDirty(true);
    };
    const setSections = (sections: Section[]) => update({ sections });
    const move = (i: number, d: number) => {
        const next = [...model.sections];
        const [s] = next.splice(i, 1);
        next.splice(i + d, 0, s);
        setSections(next);
        setOpen(i + d);
    };

    const save = () => {
        setSaving(true);
        const opts = {
            preserveScroll: true,
            onError: (e: Record<string, string>) => setErrors(e),
            onSuccess: () => {
                setErrors({});
                setDirty(false);
            },
            onFinish: () => setSaving(false),
        };
        if (model.id) router.put(`/admin/pages/${model.id}`, model as any, opts);
        else router.post('/admin/pages', model as any, opts);
    };

    const publicUrl = model.slug === 'home' ? '/en' : `/en/${model.slug}`;

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Pages', href: '/admin/pages' },
                { title: pick(model.title) || 'New page', href: '#' },
            ]}
        >
            <Head title={`Edit ${pick(model.title) || 'page'}`} />
            <div className="space-y-6 p-4 md:p-6">
                <PageHeader
                    title={pick(model.title) || 'New page'}
                    description="Click a section to edit it. Use the arrows to reorder, the eye to hide it without deleting."
                    actions={
                        <>
                            {model.id && (
                                <Button variant="outline" asChild>
                                    <a href={publicUrl} target="_blank">
                                        <ExternalLink /> View
                                    </a>
                                </Button>
                            )}
                            <Button onClick={save} disabled={saving}>
                                <Save /> {saving ? 'Saving…' : dirty ? 'Save changes' : 'Saved'}
                            </Button>
                        </>
                    }
                />

                {Object.keys(errors).length > 0 && (
                    <div className="border-destructive/40 bg-destructive/5 text-destructive rounded-lg border p-4 text-sm">
                        {Object.values(errors).join(' ')}
                    </div>
                )}

                <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
                    <div className="space-y-3">
                        {model.sections.map((s, i) => {
                            const schema = sectionSchemas[s.type];
                            const isOpen = open === i;
                            const heading = pick(s.data?.title) || pick(s.data?.eyebrow) || '';
                            return (
                                <Card
                                    key={i}
                                    className={cn('overflow-hidden transition', s.hidden && 'opacity-60', isOpen && 'ring-primary/30 ring-2')}
                                >
                                    <div className="flex items-center gap-2 p-3">
                                        <GripVertical className="text-muted-foreground size-4" />
                                        <button className="flex flex-1 items-center gap-3 text-left" onClick={() => setOpen(isOpen ? null : i)}>
                                            <span className="bg-primary/10 text-primary grid size-8 shrink-0 place-items-center rounded-[50%_50%_50%_0] text-xs font-bold">
                                                {i + 1}
                                            </span>
                                            <span className="min-w-0">
                                                <span className="block text-sm font-semibold">{schema?.label ?? s.type}</span>
                                                <span className="text-muted-foreground block truncate text-xs">{heading.replace(/\*/g, '')}</span>
                                            </span>
                                            {s.hidden && <Badge variant="secondary">Hidden</Badge>}
                                            <ChevronDown className={cn('ml-auto size-4 transition-transform', isOpen && 'rotate-180')} />
                                        </button>
                                        <div className="flex">
                                            <Button
                                                size="icon"
                                                variant="ghost"
                                                className="size-8"
                                                disabled={i === 0}
                                                onClick={() => move(i, -1)}
                                                title="Move up"
                                            >
                                                <ArrowUp />
                                            </Button>
                                            <Button
                                                size="icon"
                                                variant="ghost"
                                                className="size-8"
                                                disabled={i === model.sections.length - 1}
                                                onClick={() => move(i, 1)}
                                                title="Move down"
                                            >
                                                <ArrowDown />
                                            </Button>
                                            <Button
                                                size="icon"
                                                variant="ghost"
                                                className="size-8"
                                                title={s.hidden ? 'Show' : 'Hide'}
                                                onClick={() => setSections(model.sections.map((x, j) => (j === i ? { ...x, hidden: !x.hidden } : x)))}
                                            >
                                                {s.hidden ? <EyeOff /> : <Eye />}
                                            </Button>
                                            <Button
                                                size="icon"
                                                variant="ghost"
                                                className="size-8"
                                                title="Duplicate"
                                                onClick={() =>
                                                    setSections([
                                                        ...model.sections.slice(0, i + 1),
                                                        structuredClone(s),
                                                        ...model.sections.slice(i + 1),
                                                    ])
                                                }
                                            >
                                                <Copy />
                                            </Button>
                                            <Button
                                                size="icon"
                                                variant="ghost"
                                                className="text-destructive size-8"
                                                title="Delete"
                                                onClick={() =>
                                                    confirm('Delete this section?') && setSections(model.sections.filter((_, j) => j !== i))
                                                }
                                            >
                                                <Trash2 />
                                            </Button>
                                        </div>
                                    </div>
                                    {isOpen && schema && (
                                        <CardContent className="border-t pt-5">
                                            <p className="text-muted-foreground mb-5 text-xs">{schema.description}</p>
                                            <SchemaForm
                                                fields={[...schema.fields, BACKGROUND_FIELD]}
                                                value={s.data}
                                                onChange={(data) => setSections(model.sections.map((x, j) => (j === i ? { ...x, data } : x)))}
                                            />
                                        </CardContent>
                                    )}
                                </Card>
                            );
                        })}
                        <Button variant="outline" className="w-full border-dashed py-6" onClick={() => setAdding(true)}>
                            <Plus /> Add section
                        </Button>
                    </div>

                    <div className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-base">Page settings</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-5">
                                <div className="space-y-2">
                                    <Label>URL slug</Label>
                                    <Input
                                        value={model.slug}
                                        disabled={model.is_system}
                                        onChange={(e) => update({ slug: e.target.value })}
                                        placeholder="e.g. second-opinion"
                                    />
                                    <p className="text-muted-foreground text-xs">
                                        {model.is_system ? 'Core page: the address is fixed.' : 'Shown as /en/your-slug and /ar/your-slug.'}
                                    </p>
                                </div>
                                <Switch checked={model.is_published} onChange={(v) => update({ is_published: v })} label="Published" />
                                <SchemaForm
                                    fields={metaFields}
                                    value={model}
                                    onChange={(v) => update({ title: v.title, seo_title: v.seo_title, seo_description: v.seo_description })}
                                />
                                {!model.is_system && model.id && (
                                    <p className="text-muted-foreground text-xs">
                                        Tip: add this page to the navigation in{' '}
                                        <Link href="/admin/menus" className="text-primary underline">
                                            Menus
                                        </Link>
                                        .
                                    </p>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>

            <Dialog open={adding} onOpenChange={setAdding}>
                <DialogContent className="max-w-3xl">
                    <DialogHeader>
                        <DialogTitle>Add a section</DialogTitle>
                    </DialogHeader>
                    <div className="grid max-h-[65vh] gap-3 overflow-y-auto sm:grid-cols-2">
                        {Object.entries(sectionSchemas).map(([type, schema]) => (
                            <button
                                key={type}
                                onClick={() => {
                                    setSections([...model.sections, { type, data: structuredClone(schema.defaults) }]);
                                    setOpen(model.sections.length);
                                    setAdding(false);
                                }}
                                className="hover:border-primary hover:bg-primary/5 rounded-xl border p-4 text-left transition"
                            >
                                <p className="font-semibold">{schema.label}</p>
                                <p className="text-muted-foreground mt-1 text-xs">{schema.description}</p>
                            </button>
                        ))}
                    </div>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
