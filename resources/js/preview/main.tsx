/**
 * Static preview of the public website for GitHub Pages.
 * Uses the same React site as Laravel, fed from the seed JSON in database/data.
 */
import { SiteProvider } from '@/site/context';
import SiteApp from '@/site/SiteApp';
import type { Bundle, Locale } from '@/site/types';
import { StrictMode, useCallback, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import cases from '../../../database/data/cases.json';
import faqs from '../../../database/data/faqs.json';
import menus from '../../../database/data/menus.json';
import news from '../../../database/data/news.json';
import pages from '../../../database/data/pages.json';
import posts from '../../../database/data/posts.json';
import publications from '../../../database/data/publications.json';
import services from '../../../database/data/services.json';
import settings from '../../../database/data/settings.json';
import testimonials from '../../../database/data/testimonials.json';
import '../../css/app.css';

const bundle = {
    settings,
    menus,
    pages: Object.fromEntries(pages.map((p) => [p.slug, p])),
    services,
    posts: [...posts].sort((a, b) => String(b.published_at).localeCompare(String(a.published_at))),
    news: news.map((n, i) => ({ id: i, ...n })).sort((a, b) => String(b.published_at ?? '').localeCompare(String(a.published_at ?? ''))),
    publications: publications.map((p, i) => ({ id: i, ...p, year: p.published_at.slice(0, 4) })),
    faqs,
    testimonials,
    cases,
} as unknown as Bundle;

const BASE = import.meta.env.BASE_URL; // e.g. "/DrTarekYehia/"

function parseHash() {
    const raw = window.location.hash.replace(/^#/, '') || '/en';
    const [pathPart, queryPart = ''] = raw.split('?');
    const segs = pathPart.split('/').filter(Boolean);
    const locale: Locale = segs[0] === 'ar' ? 'ar' : 'en';
    const path = '/' + (segs[0] === 'ar' || segs[0] === 'en' ? segs.slice(1) : segs).join('/');
    return { locale, path, query: new URLSearchParams(queryPart) };
}

function PreviewApp() {
    const [route, setRoute] = useState(parseHash);
    useEffect(() => {
        const onHash = () => setRoute(parseHash());
        window.addEventListener('hashchange', onHash);
        return () => window.removeEventListener('hashchange', onHash);
    }, []);
    const onNavigate = useCallback((url: string) => {
        window.location.hash = url.split('#')[1] ?? '/en';
    }, []);
    const submitContact = useCallback(async () => {
        throw new Error('Preview only');
    }, []);
    return (
        <SiteProvider
            locale={route.locale}
            mode="static"
            basePath={BASE}
            bundle={bundle}
            route={{ path: route.path, query: route.query }}
            onNavigate={onNavigate}
            submitContact={submitContact}
        >
            <SiteApp />
        </SiteProvider>
    );
}

createRoot(document.getElementById('app')!).render(
    <StrictMode>
        <PreviewApp />
    </StrictMode>,
);
