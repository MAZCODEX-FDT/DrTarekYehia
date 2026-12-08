import { PageHeader } from '@/admin/ui';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { Head, router } from '@inertiajs/react';
import { Mail, MailOpen, MessageCircle, Phone, Trash2 } from 'lucide-react';

interface Msg {
    id: number;
    name: string;
    phone: string | null;
    email: string | null;
    subject: string | null;
    message: string | null;
    locale: string;
    read_at: string | null;
    created_at: string;
}

export default function Messages({ messages }: { messages: { data: Msg[]; links: { url: string | null; label: string; active: boolean }[] } }) {
    const wa = (phone: string) => `https://wa.me/${phone.replace(/\D/g, '').replace(/^0/, '20')}`;
    return (
        <AppLayout breadcrumbs={[{ title: 'Inbox', href: '/admin/messages' }]}>
            <Head title="Inbox" />
            <div className="space-y-6 p-4 md:p-6">
                <PageHeader title="Inbox" description="Appointment requests sent from the website contact form." />
                <div className="space-y-3">
                    {messages.data.length === 0 && <p className="text-muted-foreground py-16 text-center">No requests yet.</p>}
                    {messages.data.map((m) => (
                        <Card key={m.id} className={m.read_at ? 'opacity-75' : 'border-primary/40'}>
                            <CardContent className="flex flex-col gap-4 p-5 md:flex-row md:items-start">
                                <div className="flex-1 space-y-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <p className="font-semibold">{m.name}</p>
                                        {!m.read_at && <Badge>New</Badge>}
                                        {m.subject && <Badge variant="outline">{m.subject}</Badge>}
                                        <Badge variant="secondary">{m.locale.toUpperCase()}</Badge>
                                        <span className="text-muted-foreground text-xs">{new Date(m.created_at).toLocaleString()}</span>
                                    </div>
                                    <p className="text-muted-foreground text-sm">
                                        {m.phone} {m.email && `· ${m.email}`}
                                    </p>
                                    {m.message && <p className="pt-2 text-sm whitespace-pre-line">{m.message}</p>}
                                </div>
                                <div className="flex shrink-0 gap-1">
                                    {m.phone && (
                                        <>
                                            <Button size="sm" variant="outline" asChild>
                                                <a href={`tel:${m.phone}`}>
                                                    <Phone /> Call
                                                </a>
                                            </Button>
                                            <Button size="sm" variant="outline" asChild>
                                                <a href={wa(m.phone)} target="_blank">
                                                    <MessageCircle /> WhatsApp
                                                </a>
                                            </Button>
                                        </>
                                    )}
                                    <Button
                                        size="icon"
                                        variant="ghost"
                                        title={m.read_at ? 'Mark unread' : 'Mark read'}
                                        onClick={() => router.patch(`/admin/messages/${m.id}`, {}, { preserveScroll: true })}
                                    >
                                        {m.read_at ? <Mail /> : <MailOpen />}
                                    </Button>
                                    <Button
                                        size="icon"
                                        variant="ghost"
                                        className="text-destructive"
                                        onClick={() =>
                                            confirm('Delete this request?') && router.delete(`/admin/messages/${m.id}`, { preserveScroll: true })
                                        }
                                    >
                                        <Trash2 />
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
                {messages.links.length > 3 && (
                    <div className="flex flex-wrap gap-1">
                        {messages.links.map((l, i) => (
                            <Button
                                key={i}
                                size="sm"
                                variant={l.active ? 'default' : 'outline'}
                                disabled={!l.url}
                                onClick={() => l.url && router.visit(l.url)}
                            >
                                <span dangerouslySetInnerHTML={{ __html: l.label }} />
                            </Button>
                        ))}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
