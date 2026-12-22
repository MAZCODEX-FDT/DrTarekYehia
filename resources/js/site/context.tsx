import { createContext, useCallback, useContext, useMemo, type ReactNode } from 'react';
import { ui, type UIKey } from './i18n';
import type { Bundle, L, LList, Locale } from './types';

export type SiteMode = 'laravel' | 'static';

export interface SiteRoute {
    path: string; // e.g. "/conditions/hearing-loss"
    query: URLSearchParams;
}

export interface BookingDay {
    date: string; // YYYY-MM-DD, clinic time
    slots: string[]; // "09:00 AM - 09:30 AM"
}

/** Live booking in the clinic's calendar. Absent when it isn't connected (and in the static preview). */
export interface BookingApi {
    loadDays: () => Promise<BookingDay[]>;
    /** "requested" means the calendar couldn't be reached and the clinic will confirm by phone. */
    book: (data: Record<string, string>) => Promise<'booked' | 'requested'>;
}

interface SiteContextValue {
    locale: Locale;
    dir: 'ltr' | 'rtl';
    mode: SiteMode;
    bundle: Bundle;
    route: SiteRoute;
    /** Build an href for an internal path like "/about" (handles locale, hash routing). */
    href: (path: string, locale?: Locale) => string;
    navigate: (path: string, locale?: Locale) => void;
    /** Resolve an asset path like "/images/x.jpg". */
    asset: (src?: string | null) => string;
    /** Pick the current-locale string from a localized value. */
    t: (value: L) => string;
    tl: (value: LList) => string[];
    u: (key: UIKey) => string;
    submitContact: (data: Record<string, string>) => Promise<void>;
    booking?: BookingApi;
}

const SiteContext = createContext<SiteContextValue | null>(null);

export function useSite() {
    const ctx = useContext(SiteContext);
    if (!ctx) throw new Error('useSite must be used inside <SiteProvider>');
    return ctx;
}

export function isExternal(url: string) {
    return /^(https?:|mailto:|tel:|#|\/\/)/.test(url) || url.startsWith('/admin') || url.startsWith('/login') || url.startsWith('/storage');
}

interface ProviderProps {
    locale: Locale;
    mode: SiteMode;
    bundle: Bundle;
    route: SiteRoute;
    basePath?: string; // static mode: e.g. "/DrTarekYehia/"
    onNavigate: (url: string) => void;
    submitContact: (data: Record<string, string>) => Promise<void>;
    booking?: BookingApi;
    children: ReactNode;
}

export function SiteProvider({ locale, mode, bundle, route, basePath = '/', onNavigate, submitContact, booking, children }: ProviderProps) {
    const href = useCallback(
        (path: string, lc: Locale = locale) => {
            if (!path) return '#';
            if (isExternal(path)) return path;
            const clean = path.startsWith('/') ? path : `/${path}`;
            const full = `/${lc}${clean === '/' ? '' : clean}`;
            return mode === 'static' ? `${basePath}#${full}` : full;
        },
        [locale, mode, basePath],
    );

    const value = useMemo<SiteContextValue>(
        () => ({
            locale,
            dir: locale === 'ar' ? 'rtl' : 'ltr',
            mode,
            bundle,
            route,
            href,
            navigate: (path, lc) => onNavigate(href(path, lc)),
            asset: (src) => {
                if (!src) return '';
                if (/^(https?:|data:|blob:)/.test(src)) return src;
                return mode === 'static' ? `${basePath}${src.replace(/^\//, '')}` : src;
            },
            t: (v) => {
                if (v == null) return '';
                if (typeof v === 'string') return v;
                return v[locale] || v.en || v.ar || '';
            },
            tl: (v) => (v ? v[locale] || v.en || [] : []),
            u: (key) => ui[locale][key] ?? ui.en[key],
            submitContact,
            booking,
        }),
        [locale, mode, bundle, route, href, basePath, onNavigate, submitContact, booking],
    );

    return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}
