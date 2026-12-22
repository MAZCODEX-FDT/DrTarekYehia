import { PageHeader } from '@/admin/ui';
import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { Head, router, useForm } from '@inertiajs/react';

interface Props {
    connected: boolean;
    doctors: { id: number; name: string }[];
    doctorId: number | null;
    openDays: number;
    daysAhead: number;
    error: string | null;
}

export default function Booking({ connected, doctors, doctorId, openDays, daysAhead, error }: Props) {
    const form = useForm({ key: '' });
    const connect = (e: React.FormEvent) => {
        e.preventDefault();
        form.post('/admin/booking', { preserveScroll: true, onSuccess: () => form.reset() });
    };

    const status = () => {
        if (error) return error;
        if (doctors.length === 0) return 'There is no doctor in MazMed yet. Add Dr. Tarek and his working hours there.';
        if (doctors.length > 1 && !doctorId) return 'Choose the doctor patients book with.';
        if (openDays === 0) return `There are no free times in the next ${daysAhead} days. Check the working hours in MazMed.`;
        return null;
    };
    const waiting = connected ? status() : null;

    return (
        <AppLayout breadcrumbs={[{ title: 'Online booking', href: '/admin/booking' }]}>
            <Head title="Online booking" />
            <div className="space-y-6 p-4 md:p-6">
                <PageHeader title="Online booking" description="Patients pick a free time on the Contact page and it is booked in MazMed." />

                {connected && (
                    <Card>
                        <CardContent className="space-y-5 p-5">
                            <div className="space-y-2">
                                <Badge variant={waiting ? 'secondary' : 'default'}>
                                    {waiting ? 'Connected, not taking bookings yet' : 'Taking bookings'}
                                </Badge>
                                <p className="text-sm">
                                    {waiting
                                        ? `${waiting} Until then the website shows the appointment request form.`
                                        : `${openDays} of the next ${daysAhead} days have free times.`}
                                </p>
                            </div>
                            {doctors.length > 1 && (
                                <div className="max-w-sm space-y-2">
                                    <Label htmlFor="doctor">Doctor</Label>
                                    <select
                                        id="doctor"
                                        value={doctorId ?? ''}
                                        onChange={(e) => router.put('/admin/booking', { doctor_id: e.target.value }, { preserveScroll: true })}
                                        className="border-input bg-background h-9 w-full rounded-md border px-3 text-sm"
                                    >
                                        <option value="" disabled>
                                            Choose…
                                        </option>
                                        {doctors.map((d) => (
                                            <option key={d.id} value={d.id}>
                                                {d.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            )}
                            <Button
                                variant="outline"
                                onClick={() =>
                                    confirm('Disconnect MazMed? The website will go back to the appointment request form.') &&
                                    router.delete('/admin/booking', { preserveScroll: true })
                                }
                            >
                                Disconnect
                            </Button>
                        </CardContent>
                    </Card>
                )}

                <Card>
                    <CardContent className="p-5">
                        <form onSubmit={connect} className="max-w-xl space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="key">{connected ? 'Replace the MazMed key' : 'MazMed key'}</Label>
                                <Input
                                    id="key"
                                    type="password"
                                    autoComplete="off"
                                    required
                                    value={form.data.key}
                                    onChange={(e) => form.setData('key', e.target.value)}
                                    placeholder="mzk_…"
                                />
                                <InputError message={form.errors.key} />
                                <p className="text-muted-foreground text-sm">
                                    Create it in the clinic's MazMed under{' '}
                                    <a
                                        className="underline"
                                        href="https://drtarekyehia.mazmed.net/admin/settings/api"
                                        target="_blank"
                                        rel="noreferrer"
                                    >
                                        Settings, API and webhooks
                                    </a>
                                    . Allow it to read doctors, read and write appointments, and write patients. It is stored encrypted and never
                                    shown again.
                                </p>
                            </div>
                            <Button disabled={form.processing}>{form.processing ? 'Checking…' : 'Connect'}</Button>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
