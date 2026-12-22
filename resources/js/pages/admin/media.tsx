import { isPdf, uploadFiles, type MediaItem } from '@/admin/fields';
import { PageHeader } from '@/admin/ui';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { Head, router } from '@inertiajs/react';
import { Check, Copy, FileText, Trash2, Upload } from 'lucide-react';
import { useRef, useState } from 'react';

export default function Media({ items }: { items: MediaItem[] }) {
    const fileRef = useRef<HTMLInputElement>(null);
    const [busy, setBusy] = useState(false);
    const [copied, setCopied] = useState<string | null>(null);
    const [drag, setDrag] = useState(false);

    const upload = async (files: FileList | File[]) => {
        setBusy(true);
        await uploadFiles(files).catch(() => alert('Upload failed'));
        setBusy(false);
        router.reload({ only: ['items'] });
    };

    return (
        <AppLayout breadcrumbs={[{ title: 'Media library', href: '/admin/media' }]}>
            <Head title="Media library" />
            <div className="space-y-6 p-4 md:p-6">
                <PageHeader
                    title="Media library"
                    description="Upload photos and PDFs once and pick them anywhere in the CMS. Bundled website photos are listed too."
                    actions={
                        <Button onClick={() => fileRef.current?.click()} disabled={busy}>
                            <Upload /> {busy ? 'Uploading…' : 'Upload'}
                        </Button>
                    }
                />
                <input
                    ref={fileRef}
                    type="file"
                    multiple
                    accept="image/*,video/mp4,application/pdf"
                    className="hidden"
                    onChange={(e) => e.target.files?.length && upload(e.target.files)}
                />
                <div
                    onDragOver={(e) => {
                        e.preventDefault();
                        setDrag(true);
                    }}
                    onDragLeave={() => setDrag(false)}
                    onDrop={(e) => {
                        e.preventDefault();
                        setDrag(false);
                        if (e.dataTransfer.files.length) upload(e.dataTransfer.files);
                    }}
                    className={`grid gap-4 rounded-xl border-2 border-dashed p-4 sm:grid-cols-3 lg:grid-cols-5 ${drag ? 'border-primary bg-primary/5' : 'border-transparent'}`}
                >
                    {items.map((m) => (
                        <div key={m.url} className="group bg-card overflow-hidden rounded-xl border">
                            <div className="bg-muted relative aspect-square">
                                {isPdf(m.url) ? (
                                    <a href={m.url} target="_blank" rel="noreferrer" className="grid size-full place-items-center">
                                        <FileText className="text-muted-foreground size-10" />
                                    </a>
                                ) : (
                                    <img src={m.url} alt="" loading="lazy" className="size-full object-cover" />
                                )}
                                {m.uploaded && <Badge className="absolute top-2 left-2">Uploaded</Badge>}
                            </div>
                            <div className="flex items-center gap-1 p-2">
                                <p className="text-muted-foreground min-w-0 flex-1 truncate text-xs">{isPdf(m.url) ? m.name : m.url}</p>
                                <Button
                                    size="icon"
                                    variant="ghost"
                                    className="size-7"
                                    onClick={() => {
                                        navigator.clipboard.writeText(m.url);
                                        setCopied(m.url);
                                        setTimeout(() => setCopied(null), 1500);
                                    }}
                                >
                                    {copied === m.url ? <Check /> : <Copy />}
                                </Button>
                                {m.uploaded && m.id && (
                                    <Button
                                        size="icon"
                                        variant="ghost"
                                        className="text-destructive size-7"
                                        onClick={() =>
                                            confirm('Delete this file?') && router.delete(`/admin/media/${m.id}`, { preserveScroll: true })
                                        }
                                    >
                                        <Trash2 />
                                    </Button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </AppLayout>
    );
}
