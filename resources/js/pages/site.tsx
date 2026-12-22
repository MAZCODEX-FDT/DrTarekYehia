import { SiteProvider, type BookingApi } from '@/site/context';
import SiteApp from '@/site/SiteApp';
import type { Bundle, Locale } from '@/site/types';
import { router, usePage } from '@inertiajs/react';
import { useCallback, useMemo } from 'react';

interface Props {
    locale: Locale;
    path: string;
    bundle: Bundle;
    onlineBooking: boolean;
    [key: string]: unknown;
}

const bookingApi: BookingApi = {
    loadDays: async () => {
        const res = await fetch('/booking/availability', { headers: { Accept: 'application/json' } });
        if (!res.ok) throw new Error(`Availability failed: ${res.status}`);
        return (await res.json()).days;
    },
    book: (data) =>
        new Promise((resolve, reject) => {
            let settled = false;
            router.post('/booking', data, {
                preserveScroll: true,
                preserveState: true,
                onSuccess: (page) => {
                    settled = true;
                    resolve((page.props.flash as { booking?: string } | undefined)?.booking === 'booked' ? 'booked' : 'requested');
                },
                onError: (errors) => {
                    settled = true;
                    reject({ errors });
                },
                onFinish: () => !settled && reject({ errors: {} }),
            });
        }),
};

/** Inertia entry for the public website (served by Laravel). */
export default function Site({ locale, path, bundle, onlineBooking }: Props) {
    const { url } = usePage();
    const query = useMemo(() => new URLSearchParams(url.split('?')[1] ?? ''), [url]);

    const onNavigate = useCallback((to: string) => router.visit(to, { preserveScroll: false }), []);
    const submitContact = useCallback(
        (data: Record<string, string>) =>
            new Promise<void>((resolve, reject) =>
                router.post('/contact-request', data, {
                    preserveScroll: true,
                    preserveState: true,
                    onSuccess: () => resolve(),
                    onError: (errors) => reject({ errors }),
                }),
            ),
        [],
    );

    return (
        <SiteProvider
            locale={locale}
            mode="laravel"
            bundle={bundle}
            route={{ path, query }}
            onNavigate={onNavigate}
            submitContact={submitContact}
            booking={onlineBooking ? bookingApi : undefined}
        >
            <SiteApp />
        </SiteProvider>
    );
}
