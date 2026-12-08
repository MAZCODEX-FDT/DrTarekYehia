import { PageHeader, pick } from '@/admin/ui';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import AppLayout from '@/layouts/app-layout';
import { cn } from '@/lib/utils';
import { Head, router } from '@inertiajs/react';
import { ArrowDown, ArrowUp, CornerDownRight, Plus, Save, Trash2 } from 'lucide-react';
import { useState } from 'react';

interface Item {
    label: { en?: string; ar?: string };
    url: string;
    children?: Item[];
}

const MENUS = [
    { key: 'header', label: 'Header navigation', help: 'Links in the top bar. Items with sub-links show a dropdown.' },
    { key: 'footer', label: 'Footer columns', help: 'Each top-level item is a column heading; its sub-links are listed below it.' },
];

export default function Menus({ menus, pages }: { menus: Record<string, Item[]>; pages: { slug: string; title: any }[] }) {
    const [active, setActive] = useState('header');
    const [data, setData] = useState<Record<string, Item[]>>(menus);
    const [saving, setSaving] = useState(false);
    const items = data[active] ?? [];
    const setItems = (next: Item[]) => setData((d) => ({ ...d, [active]: next }));

    const suggestions = [
        ...pages.map((p) => ({ url: p.slug === 'home' ? '/' : `/${p.slug}`, label: pick(p.title) })),
        { url: '/conditions?area=ear', label: 'Conditions: Ear' },
        { url: '/conditions?area=nose', label: 'Conditions: Nose' },
        { url: '/conditions?area=throat', label: 'Conditions: Throat' },
        { url: '/conditions?area=head-neck', label: 'Conditions: Head & Neck' },
        { url: '/conditions?area=skull-base', label: 'Conditions: Skull Base' },
        { url: '/conditions?area=facial', label: 'Conditions: Facial' },
    ];

    const save = () => {
        setSaving(true);
        router.put(`/admin/menus/${active}`, { items: items as any }, { preserveScroll: true, onFinish: () => setSaving(false) });
    };

    return (
        <AppLayout breadcrumbs={[{ title: 'Menus', href: '/admin/menus' }]}>
            <Head title="Menus" />
            <datalist id="page-links">
                {suggestions.map((s) => (
                    <option key={s.url} value={s.url}>
                        {s.label}
                    </option>
                ))}
            </datalist>
            <div className="space-y-6 p-4 md:p-6">
                <PageHeader
                    title="Menus"
                    description="Labels are bilingual. Links starting with / are pages on this site (language is added automatically); full https:// links open in a new tab."
                    actions={
                        <Button onClick={save} disabled={saving}>
                            <Save /> {saving ? 'Saving…' : 'Save menu'}
                        </Button>
                    }
                />
                <div className="flex gap-2">
                    {MENUS.map((m) => (
                        <button
                            key={m.key}
                            onClick={() => setActive(m.key)}
                            className={cn(
                                'rounded-full px-4 py-2 text-sm font-medium',
                                active === m.key ? 'bg-primary text-primary-foreground' : 'bg-muted',
                            )}
                        >
                            {m.label}
                        </button>
                    ))}
                </div>
                <p className="text-muted-foreground text-sm">{MENUS.find((m) => m.key === active)?.help}</p>
                <ItemList items={items} onChange={setItems} depth={0} />
            </div>
        </AppLayout>
    );
}

function ItemList({ items, onChange, depth }: { items: Item[]; onChange: (i: Item[]) => void; depth: number }) {
    const move = (i: number, d: number) => {
        const next = [...items];
        const [x] = next.splice(i, 1);
        next.splice(i + d, 0, x);
        onChange(next);
    };
    const set = (i: number, patch: Partial<Item>) => onChange(items.map((x, j) => (j === i ? { ...x, ...patch } : x)));
    return (
        <div className={cn('space-y-3', depth > 0 && 'border-l-2 border-dashed pl-6')}>
            {items.map((item, i) => (
                <Card key={i}>
                    <CardContent className="space-y-3 p-4">
                        <div className="flex flex-wrap items-center gap-2">
                            {depth > 0 && <CornerDownRight className="text-muted-foreground size-4" />}
                            <Input
                                className="w-44 flex-1"
                                placeholder="Label (EN)"
                                value={item.label?.en ?? ''}
                                onChange={(e) => set(i, { label: { ...item.label, en: e.target.value } })}
                            />
                            <Input
                                className="w-44 flex-1"
                                dir="rtl"
                                placeholder="الاسم (AR)"
                                value={item.label?.ar ?? ''}
                                onChange={(e) => set(i, { label: { ...item.label, ar: e.target.value } })}
                            />
                            <Input
                                className="w-56 flex-1 font-mono text-xs"
                                list="page-links"
                                placeholder="/about"
                                value={item.url ?? ''}
                                onChange={(e) => set(i, { url: e.target.value })}
                            />
                            <div className="flex">
                                <Button size="icon" variant="ghost" className="size-8" disabled={i === 0} onClick={() => move(i, -1)}>
                                    <ArrowUp />
                                </Button>
                                <Button size="icon" variant="ghost" className="size-8" disabled={i === items.length - 1} onClick={() => move(i, 1)}>
                                    <ArrowDown />
                                </Button>
                                <Button
                                    size="icon"
                                    variant="ghost"
                                    className="text-destructive size-8"
                                    onClick={() => onChange(items.filter((_, j) => j !== i))}
                                >
                                    <Trash2 />
                                </Button>
                            </div>
                        </div>
                        {depth === 0 && (
                            <>
                                {!!item.children?.length && (
                                    <ItemList items={item.children} depth={1} onChange={(children) => set(i, { children })} />
                                )}
                                <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => set(i, { children: [...(item.children ?? []), { label: {}, url: '' }] })}
                                >
                                    <Plus /> Add sub-link
                                </Button>
                            </>
                        )}
                    </CardContent>
                </Card>
            ))}
            <Button variant="outline" size="sm" onClick={() => onChange([...items, { label: {}, url: '' }])}>
                <Plus /> Add {depth ? 'sub-link' : 'link'}
            </Button>
        </div>
    );
}
