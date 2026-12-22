import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { ArrowDown, ArrowUp, ChevronDown, Copy, FileText, ImagePlus, Plus, Trash2, Upload, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { Field } from './schemas';

export const getPath = (obj: any, path: string) => path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj);
export const setPath = (obj: any, path: string, value: any): any => {
    const [head, ...rest] = path.split('.');
    const base = Array.isArray(obj) ? [...obj] : { ...(obj ?? {}) };
    base[head] = rest.length ? setPath(base[head], rest.join('.'), value) : value;
    return base;
};

export function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
    return (
        <textarea
            {...props}
            className={cn(
                'border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex min-h-[90px] w-full rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-hidden',
                props.className,
            )}
        />
    );
}

export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label?: string }) {
    return (
        <button
            type="button"
            onClick={() => onChange(!checked)}
            className="inline-flex items-center gap-3 text-sm"
            role="switch"
            aria-checked={checked}
        >
            <span className={cn('relative h-6 w-11 rounded-full transition-colors', checked ? 'bg-primary' : 'bg-muted-foreground/30')}>
                <span className={cn('absolute top-0.5 size-5 rounded-full bg-white shadow transition-all', checked ? 'left-[22px]' : 'left-0.5')} />
            </span>
            {label}
        </button>
    );
}

function LangTag({ lang }: { lang: 'en' | 'ar' }) {
    return (
        <span className="text-muted-foreground bg-muted absolute top-2 right-2 rounded px-1.5 py-0.5 text-[10px] font-bold uppercase">{lang}</span>
    );
}

/** Image chooser: thumbnail + library picker + manual URL. */
export function ImageField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
    const [open, setOpen] = useState(false);
    return (
        <div className="flex items-start gap-3">
            <button
                type="button"
                onClick={() => setOpen(true)}
                className="bg-muted grid size-20 shrink-0 place-items-center overflow-hidden rounded-lg border border-dashed"
            >
                {value ? <img src={value} alt="" className="size-full object-cover" /> : <ImagePlus className="text-muted-foreground size-6" />}
            </button>
            <div className="flex-1 space-y-2">
                <Input value={value ?? ''} onChange={(e) => onChange(e.target.value)} placeholder="/images/… or /storage/media/…" />
                <div className="flex gap-2">
                    <Button type="button" size="sm" variant="outline" onClick={() => setOpen(true)}>
                        Choose from library
                    </Button>
                    {value && (
                        <Button type="button" size="sm" variant="ghost" onClick={() => onChange('')}>
                            Remove
                        </Button>
                    )}
                </div>
            </div>
            <MediaPicker
                open={open}
                onOpenChange={setOpen}
                onPick={(url) => {
                    onChange(url);
                    setOpen(false);
                }}
            />
        </div>
    );
}

/** PDF chooser: library picker + manual URL. */
export function PdfField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
    const [open, setOpen] = useState(false);
    return (
        <div className="space-y-2">
            <Input value={value ?? ''} onChange={(e) => onChange(e.target.value)} placeholder="Upload a PDF or paste its link" />
            <div className="flex gap-2">
                <Button type="button" size="sm" variant="outline" onClick={() => setOpen(true)}>
                    <FileText /> Upload or choose a PDF
                </Button>
                {value && (
                    <>
                        <Button type="button" size="sm" variant="ghost" asChild>
                            <a href={value} target="_blank" rel="noreferrer">
                                Open
                            </a>
                        </Button>
                        <Button type="button" size="sm" variant="ghost" onClick={() => onChange('')}>
                            Remove
                        </Button>
                    </>
                )}
            </div>
            <MediaPicker
                kind="pdf"
                open={open}
                onOpenChange={setOpen}
                onPick={(url) => {
                    onChange(url);
                    setOpen(false);
                }}
            />
        </div>
    );
}

export const isPdf = (url: string) => /\.pdf$/i.test(url);

export interface MediaItem {
    id: number | null;
    name: string;
    url: string;
    size: number;
    uploaded: boolean;
}

export async function uploadFiles(files: FileList | File[]) {
    const body = new FormData();
    Array.from(files).forEach((f) => body.append('files[]', f));
    const token = decodeURIComponent(
        document.cookie
            .split('; ')
            .find((c) => c.startsWith('XSRF-TOKEN='))
            ?.split('=')[1] ?? '',
    );
    const res = await fetch('/admin/media', {
        method: 'POST',
        body,
        headers: { 'X-XSRF-TOKEN': token, Accept: 'application/json' },
        credentials: 'same-origin',
    });
    if (!res.ok && res.status !== 302) throw new Error('Upload failed');
}

interface MediaPickerProps {
    kind?: 'image' | 'pdf';
    open: boolean;
    onOpenChange: (o: boolean) => void;
    onPick: (url: string) => void;
}

export function MediaPicker({ kind = 'image', open, onOpenChange, onPick }: MediaPickerProps) {
    const [items, setItems] = useState<MediaItem[]>([]);
    const [q, setQ] = useState('');
    const [busy, setBusy] = useState(false);
    const fileRef = useRef<HTMLInputElement>(null);
    const load = () =>
        fetch('/admin/media/list', { headers: { Accept: 'application/json' } })
            .then((r) => r.json())
            .then(setItems);
    useEffect(() => {
        if (open) load();
    }, [open]);
    const list = items.filter((i) => isPdf(i.url) === (kind === 'pdf') && (!q || `${i.name} ${i.url}`.toLowerCase().includes(q.toLowerCase())));
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[85vh] max-w-4xl overflow-hidden">
                <DialogHeader>
                    <DialogTitle>Media library</DialogTitle>
                </DialogHeader>
                <div className="flex gap-2">
                    <Input placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} />
                    <input
                        ref={fileRef}
                        type="file"
                        multiple
                        accept={kind === 'pdf' ? 'application/pdf' : 'image/*'}
                        className="hidden"
                        onChange={async (e) => {
                            if (!e.target.files?.length) return;
                            setBusy(true);
                            await uploadFiles(e.target.files).catch(() => alert('Upload failed. Files can be up to 20 MB.'));
                            setBusy(false);
                            load();
                        }}
                    />
                    <Button type="button" onClick={() => fileRef.current?.click()} disabled={busy}>
                        <Upload /> {busy ? 'Uploading…' : 'Upload'}
                    </Button>
                </div>
                <div className="grid max-h-[60vh] grid-cols-3 gap-3 overflow-y-auto pr-1 sm:grid-cols-5">
                    {list.map((m) => (
                        <button
                            key={m.url}
                            type="button"
                            onClick={() => onPick(m.url)}
                            className="group hover:ring-primary overflow-hidden rounded-lg border text-left hover:ring-2"
                        >
                            {kind === 'pdf' ? (
                                <span className="bg-muted grid aspect-square w-full place-items-center">
                                    <FileText className="text-muted-foreground size-8" />
                                </span>
                            ) : (
                                <img src={m.url} alt="" loading="lazy" className="aspect-square w-full object-cover" />
                            )}
                            <p className="text-muted-foreground truncate px-2 py-1 text-[11px]">
                                {kind === 'pdf' ? m.name : m.url.split('/').slice(-2).join('/')}
                            </p>
                        </button>
                    ))}
                    {list.length === 0 && (
                        <p className="text-muted-foreground col-span-full py-8 text-center text-sm">Nothing here yet. Use Upload.</p>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}

function FieldInput({ field, value, onChange }: { field: Field; value: any; onChange: (v: any) => void }) {
    switch (field.type) {
        case 'text':
        case 'url':
        case 'date':
            return (
                <Input
                    type={field.type === 'date' ? 'date' : 'text'}
                    value={value ?? ''}
                    onChange={(e) => onChange(e.target.value)}
                    placeholder={'placeholder' in field ? field.placeholder : undefined}
                />
            );
        case 'number':
            return (
                <Input
                    type="number"
                    value={value ?? ''}
                    onChange={(e) => onChange(e.target.value === '' ? null : Number(e.target.value))}
                    className="max-w-32"
                />
            );
        case 'textarea':
            return <Textarea value={value ?? ''} onChange={(e) => onChange(e.target.value)} />;
        case 'toggle':
            return <Switch checked={!!value} onChange={onChange} label={value ? 'On' : 'Off'} />;
        case 'image':
            return <ImageField value={value ?? ''} onChange={onChange} />;
        case 'pdf':
            return <PdfField value={value ?? ''} onChange={onChange} />;
        case 'select':
            return (
                <select
                    value={value ?? ''}
                    onChange={(e) => onChange(e.target.value)}
                    className="border-input bg-background h-10 w-full max-w-xs rounded-md border px-3 text-sm"
                >
                    {field.options.map((o) => (
                        <option key={o.value} value={o.value}>
                            {o.label}
                        </option>
                    ))}
                </select>
            );
        case 'i18n':
            return (
                <div className="grid gap-2 md:grid-cols-2">
                    {(['en', 'ar'] as const).map((lang) => (
                        <div key={lang} className="relative">
                            <Input
                                dir={lang === 'ar' ? 'rtl' : 'ltr'}
                                value={value?.[lang] ?? ''}
                                onChange={(e) => onChange({ ...(value ?? {}), [lang]: e.target.value })}
                                className="pr-10"
                            />
                            <LangTag lang={lang} />
                        </div>
                    ))}
                </div>
            );
        case 'i18nTextarea':
        case 'i18nList':
            return (
                <div className="grid gap-2 md:grid-cols-2">
                    {(['en', 'ar'] as const).map((lang) => {
                        const v = value?.[lang];
                        const text = field.type === 'i18nList' ? (Array.isArray(v) ? v.join('\n') : '') : (v ?? '');
                        return (
                            <div key={lang} className="relative">
                                <Textarea
                                    dir={lang === 'ar' ? 'rtl' : 'ltr'}
                                    rows={field.type === 'i18nList' ? 5 : 4}
                                    value={text}
                                    onChange={(e) => {
                                        const next = field.type === 'i18nList' ? e.target.value.split('\n') : e.target.value;
                                        onChange({ ...(value ?? {}), [lang]: next });
                                    }}
                                    onBlur={(e) => {
                                        if (field.type === 'i18nList')
                                            onChange({
                                                ...(value ?? {}),
                                                [lang]: e.target.value
                                                    .split('\n')
                                                    .map((s) => s.trim())
                                                    .filter(Boolean),
                                            });
                                    }}
                                />
                                <LangTag lang={lang} />
                            </div>
                        );
                    })}
                </div>
            );
        case 'repeater':
            return <Repeater field={field} value={Array.isArray(value) ? value : []} onChange={onChange} />;
    }
}

function itemTitle(item: any, key?: string) {
    const v = key ? item?.[key] : undefined;
    if (!v) return '';
    if (typeof v === 'string') return v.split('/').pop() ?? v;
    return v.en || v.ar || '';
}

function Repeater({ field, value, onChange }: { field: Extract<Field, { type: 'repeater' }>; value: any[]; onChange: (v: any[]) => void }) {
    const [openIdx, setOpenIdx] = useState<number | null>(null);
    const move = (i: number, d: number) => {
        const next = [...value];
        const [it] = next.splice(i, 1);
        next.splice(i + d, 0, it);
        onChange(next);
    };
    return (
        <div className="space-y-2">
            {value.map((item, i) => (
                <div key={i} className="bg-muted/40 rounded-lg border">
                    <div className="flex items-center gap-2 px-3 py-2">
                        <button
                            type="button"
                            onClick={() => setOpenIdx(openIdx === i ? null : i)}
                            className="flex flex-1 items-center gap-2 text-left text-sm font-medium"
                        >
                            <ChevronDown className={cn('size-4 transition-transform', openIdx === i && 'rotate-180')} />
                            <span className="text-muted-foreground">{i + 1}.</span>
                            <span className="truncate">{itemTitle(item, field.itemLabel) || 'Untitled'}</span>
                        </button>
                        <Button type="button" size="icon" variant="ghost" className="size-8" disabled={i === 0} onClick={() => move(i, -1)}>
                            <ArrowUp />
                        </Button>
                        <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            className="size-8"
                            disabled={i === value.length - 1}
                            onClick={() => move(i, 1)}
                        >
                            <ArrowDown />
                        </Button>
                        <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            className="size-8"
                            onClick={() => onChange([...value.slice(0, i + 1), structuredClone(item), ...value.slice(i + 1)])}
                        >
                            <Copy />
                        </Button>
                        <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            className="text-destructive size-8"
                            onClick={() => onChange(value.filter((_, j) => j !== i))}
                        >
                            <Trash2 />
                        </Button>
                    </div>
                    {openIdx === i && (
                        <div className="border-t p-4">
                            <SchemaForm fields={field.fields} value={item} onChange={(v) => onChange(value.map((x, j) => (j === i ? v : x)))} />
                        </div>
                    )}
                </div>
            ))}
            <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                    onChange([...value, {}]);
                    setOpenIdx(value.length);
                }}
            >
                <Plus /> Add item
            </Button>
        </div>
    );
}

export function SchemaForm({ fields, value, onChange }: { fields: Field[]; value: any; onChange: (v: any) => void }) {
    return (
        <div className="space-y-5">
            {fields.map((f) => (
                <div key={f.key} className="space-y-2">
                    <Label className="text-sm font-semibold">{f.label}</Label>
                    <FieldInput field={f} value={getPath(value, f.key)} onChange={(v) => onChange(setPath(value, f.key, v))} />
                    {f.help && <p className="text-muted-foreground text-xs">{f.help}</p>}
                </div>
            ))}
        </div>
    );
}

export { X };
