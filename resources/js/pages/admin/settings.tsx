import { SchemaForm } from '@/admin/fields';
import { settingsSchemas } from '@/admin/schemas';
import { PageHeader } from '@/admin/ui';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { cn } from '@/lib/utils';
import { Head, Link, router } from '@inertiajs/react';
import { Save } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function Settings({ group, value }: { group: string; value: Record<string, any> }) {
    const [data, setData] = useState(value ?? {});
    const [saving, setSaving] = useState(false);
    useEffect(() => setData(value ?? {}), [group, value]);
    const schema = settingsSchemas[group];
    const save = () => {
        setSaving(true);
        router.put(`/admin/settings/${group}`, { value: data }, { preserveScroll: true, onFinish: () => setSaving(false) });
    };
    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Settings', href: '/admin/settings/site' },
                { title: schema.label, href: '#' },
            ]}
        >
            <Head title={schema.label} />
            <div className="space-y-6 p-4 md:p-6">
                <PageHeader
                    title={schema.label}
                    description={schema.description}
                    actions={
                        <Button onClick={save} disabled={saving}>
                            <Save /> {saving ? 'Saving…' : 'Save'}
                        </Button>
                    }
                />
                <div className="flex flex-wrap gap-2">
                    {Object.entries(settingsSchemas).map(([key, s]) => (
                        <Link
                            key={key}
                            href={`/admin/settings/${key}`}
                            className={cn(
                                'rounded-full px-4 py-2 text-sm font-medium',
                                key === group ? 'bg-primary text-primary-foreground' : 'bg-muted',
                            )}
                        >
                            {s.label}
                        </Link>
                    ))}
                </div>
                <Card className="max-w-4xl">
                    <CardContent className="p-6">
                        <SchemaForm fields={schema.fields} value={data} onChange={setData} />
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
