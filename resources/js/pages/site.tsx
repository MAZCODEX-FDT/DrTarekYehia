import { SiteProvider } from '@/site/context';
import SiteApp from '@/site/SiteApp';
import type { Bundle, Locale } from '@/site/types';
import { router, usePage } from '@inertiajs/react';
import { useCallback, useMemo } from 'react';

interface Props {
    locale: Locale;
    path: string;
    bundle: Bundle;
    [key: string]: unknown;
}

/** Inertia entry for the public website (served by Laravel). */
export default function Site({ locale, path, bundle }: Props) {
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
        <SiteProvider locale={locale} mode="laravel" bundle={bundle} route={{ path, query }} onNavigate={onNavigate} submitContact={submitContact}>
            <SiteApp />
        </SiteProvider>
    );
}
