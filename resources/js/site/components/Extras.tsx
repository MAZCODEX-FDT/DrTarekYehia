import { cn } from '@/lib/utils';
import { useLenis } from 'lenis/react';
import {
    ArrowUp,
    ArrowUpRight,
    CalendarCheck,
    CornerDownLeft,
    FileText,
    MessageCircle,
    Microscope,
    Newspaper,
    NotebookPen,
    Phone,
    Search,
    Stethoscope,
    X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useSite } from '../context';
import { postPath } from '../views/PostsView';
import { gsap, prefersReducedMotion, useGSAP } from './gsap';
import { Img } from './primitives';

/* ───────────── Preloader (first visit of the session only) ───────────── */

const PRELOAD_KEY = 'dty-loaded';
const shouldPreload = typeof window !== 'undefined' && !sessionStorage.getItem(PRELOAD_KEY) && !prefersReducedMotion();

/** Seconds that intro animations should wait so they play after the preloader lifts. */
export const introDelay = () => (shouldPreload ? 1.35 : 0);

export function Preloader() {
    const { bundle, t } = useSite();
    const site = bundle.settings.site ?? {};
    const ref = useRef<HTMLDivElement>(null);
    const [done, setDone] = useState(!shouldPreload);

    useGSAP(
        () => {
            if (done || !ref.current) return;
            sessionStorage.setItem(PRELOAD_KEY, '1');
            const counter = { v: 0 };
            const num = ref.current.querySelector('.pl-num')!;
            gsap.timeline({ onComplete: () => setDone(true) })
                .from('.pl-logo', { scale: 0.4, opacity: 0, rotate: -30, duration: 0.6, ease: 'back.out(1.8)' })
                .to(counter, { v: 100, duration: 0.9, ease: 'power2.inOut', onUpdate: () => (num.textContent = String(Math.round(counter.v))) }, 0)
                .to('.pl-fill', { scaleX: 1, duration: 0.9, ease: 'power2.inOut' }, 0)
                .to('.pl-inner', { y: -30, opacity: 0, duration: 0.35, ease: 'power2.in' }, 0.95)
                .to(ref.current, { clipPath: 'inset(0 0 100% 0)', duration: 0.7, ease: 'expo.inOut' }, 1.05);
        },
        { scope: ref },
    );

    if (done) return null;
    return (
        <div ref={ref} className="bg-ink fixed inset-0 z-[100] grid place-items-center text-white" style={{ clipPath: 'inset(0 0 0% 0)' }}>
            <div className="drop bg-grad-deep absolute -end-24 -top-24 size-[22rem] opacity-40 blur-3xl" />
            <div className="pl-inner relative flex flex-col items-center gap-5">
                <div className="pl-logo drop bg-grad-deep grid size-20 place-items-center p-1.5">
                    <Img src={site.logo} alt="" className="size-full rounded-full bg-white object-contain" />
                </div>
                <p className="text-sm font-semibold tracking-wide text-white/80">{t(site.name)}</p>
                <div className="h-[3px] w-40 overflow-hidden rounded-full bg-white/10">
                    <div className="pl-fill bg-grad h-full origin-left scale-x-0 rtl:origin-right" />
                </div>
                <p className="text-xs font-bold text-white/50 tabular-nums" dir="ltr">
                    <span className="pl-num">0</span>%
                </p>
            </div>
        </div>
    );
}

/* ───────────── Scroll progress line ───────────── */

export function ScrollProgress() {
    const bar = useRef<HTMLDivElement>(null);
    useLenis(({ progress }) => {
        if (bar.current) bar.current.style.transform = `scaleX(${progress || 0})`;
    });
    return (
        <div className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-[3px]">
            <div ref={bar} className="bg-grad-deep h-full origin-left scale-x-0 rtl:origin-right" />
        </div>
    );
}

/* ───────────── Search palette ───────────── */

export const openSearch = () => window.dispatchEvent(new Event('dty:search'));

type Result = { group: 'conditions' | 'news' | 'articles' | 'research' | 'blog' | 'pages'; title: string; sub: string; to: string };

export function SearchPalette() {
    const { bundle, t, u, navigate } = useSite();
    const [open, setOpen] = useState(false);
    const [q, setQ] = useState('');
    const [index, setIndex] = useState(0);
    const input = useRef<HTMLInputElement>(null);
    const panel = useRef<HTMLDivElement>(null);
    const lenis = useLenis();

    useEffect(() => {
        const show = () => setOpen(true);
        const key = (e: KeyboardEvent) => {
            const typing = /input|textarea|select/i.test((e.target as HTMLElement)?.tagName ?? '');
            if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) {
                e.preventDefault();
                setOpen(true);
            }
            if (e.key === 'Escape') setOpen(false);
        };
        window.addEventListener('dty:search', show);
        window.addEventListener('keydown', key);
        return () => {
            window.removeEventListener('dty:search', show);
            window.removeEventListener('keydown', key);
        };
    }, []);

    useEffect(() => {
        if (open) {
            lenis?.stop();
            setQ('');
            setIndex(0);
            setTimeout(() => input.current?.focus(), 60);
            if (panel.current && !prefersReducedMotion()) {
                gsap.fromTo(panel.current, { y: 30, opacity: 0, scale: 0.97 }, { y: 0, opacity: 1, scale: 1, duration: 0.5, ease: 'expo.out' });
            }
        } else lenis?.start();
    }, [open, lenis]);

    const all = useMemo<Result[]>(
        () => [
            ...bundle.services.map((s) => ({ group: 'conditions' as const, title: t(s.title), sub: t(s.summary), to: `/conditions/${s.slug}` })),
            ...bundle.posts.map((p) => ({
                group: p.kind === 'article' ? ('articles' as const) : ('blog' as const),
                title: t(p.title),
                sub: t(p.excerpt),
                to: postPath(p),
            })),
            ...bundle.news.map((n) => ({
                group: 'news' as const,
                title: t(n.title),
                sub: n.source || t(n.excerpt ?? undefined),
                to: n.slug ? `/news/${n.slug}` : `/news?item=${n.id}`,
            })),
            ...bundle.publications.map((p) => ({
                group: 'research' as const,
                title: p.title,
                sub: [p.journal, p.year].filter(Boolean).join(' · '),
                to: `/articles?paper=${p.id}`,
            })),
            ...Object.values(bundle.pages)
                .filter((p) => p.slug !== 'home')
                .map((p) => ({ group: 'pages' as const, title: t(p.title), sub: '', to: `/${p.slug}` })),
        ],
        [bundle, t],
    );

    const results = useMemo(() => {
        const needle = q.trim().toLowerCase();
        const list = needle
            ? all.filter((r) => `${r.title} ${r.sub}`.toLowerCase().includes(needle))
            : all.filter((r) => r.group === 'conditions' || r.group === 'pages').slice(0, 8);
        return list.slice(0, 12);
    }, [q, all]);

    const go = (r?: Result) => {
        if (!r) return;
        setOpen(false);
        navigate(r.to);
    };

    if (!open) return null;
    const icons = { conditions: Stethoscope, news: Newspaper, articles: FileText, research: Microscope, blog: NotebookPen, pages: ArrowUpRight };
    return (
        <div className="fixed inset-0 z-[90] flex items-start justify-center px-3 pt-[12vh] sm:pt-[14vh]" role="dialog" aria-modal="true">
            <button className="bg-ink/50 absolute inset-0 backdrop-blur-sm" onClick={() => setOpen(false)} aria-label={u('close')} />
            <div
                ref={panel}
                className="shadow-[0_40px_120px_-30px_rgba(7, 30, 61,0.6)] relative w-full max-w-xl overflow-hidden rounded-[1.5rem] bg-white"
            >
                <div className="border-ink/8 flex items-center gap-3 border-b px-4">
                    <Search className="text-brand size-4 shrink-0" />
                    <input
                        ref={input}
                        value={q}
                        onChange={(e) => {
                            setQ(e.target.value);
                            setIndex(0);
                        }}
                        onKeyDown={(e) => {
                            if (e.key === 'ArrowDown') {
                                e.preventDefault();
                                setIndex((i) => Math.min(i + 1, results.length - 1));
                            }
                            if (e.key === 'ArrowUp') {
                                e.preventDefault();
                                setIndex((i) => Math.max(i - 1, 0));
                            }
                            if (e.key === 'Enter') go(results[index]);
                        }}
                        placeholder={u('quickSearch')}
                        className="placeholder:text-ink/35 h-14 flex-1 bg-transparent text-[0.95rem] outline-none"
                    />
                    <button onClick={() => setOpen(false)} className="bg-mist grid size-8 place-items-center rounded-full" aria-label={u('close')}>
                        <X className="size-4" />
                    </button>
                </div>
                <div className="max-h-[55vh] overflow-y-auto p-2" data-lenis-prevent>
                    {results.length === 0 && <p className="text-ink/50 px-4 py-10 text-center text-sm">{u('noResults')}</p>}
                    {results.map((r, i) => {
                        const Icon = icons[r.group];
                        const first = i === 0 || results[i - 1].group !== r.group;
                        return (
                            <div key={r.to}>
                                {first && (
                                    <p className="text-ink/40 px-3 pt-3 pb-1.5 text-[0.65rem] font-bold tracking-[0.16em] uppercase rtl:tracking-normal">
                                        {u(r.group)}
                                    </p>
                                )}
                                <button
                                    onMouseEnter={() => setIndex(i)}
                                    onClick={() => go(r)}
                                    className={cn(
                                        'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-start transition-colors',
                                        i === index && 'bg-mist',
                                    )}
                                >
                                    <span
                                        className={cn(
                                            'grid size-8 shrink-0 place-items-center rounded-lg transition-colors',
                                            i === index ? 'bg-grad-deep text-white' : 'bg-mist text-brand',
                                        )}
                                    >
                                        <Icon className="size-4" />
                                    </span>
                                    <span className="min-w-0 flex-1">
                                        <span className="text-ink block truncate text-sm font-semibold">{r.title}</span>
                                        {r.sub && <span className="text-ink/50 block truncate text-xs">{r.sub}</span>}
                                    </span>
                                    {i === index && <CornerDownLeft className="text-ink/30 size-3.5 shrink-0" />}
                                </button>
                            </div>
                        );
                    })}
                </div>
                <div className="border-ink/8 text-ink/40 hidden items-center justify-between border-t px-4 py-2.5 text-[0.7rem] sm:flex">
                    <span>{u('searchHint')}</span>
                    <span dir="ltr">↑ ↓ · Enter · Esc</span>
                </div>
            </div>
        </div>
    );
}

/* ───────────── Mobile action dock ───────────── */

export function MobileDock() {
    const { bundle, u, t, navigate } = useSite();
    const site = bundle.settings.site ?? {};
    const header = bundle.settings.header ?? {};
    const [show, setShow] = useState(false);
    useLenis(({ scroll, limit }) => setShow(scroll > 280 && scroll < limit - 40));

    const item = 'flex flex-1 flex-col items-center gap-1 rounded-2xl py-2 text-[0.65rem] font-semibold text-ink/70 active:scale-95 transition';
    return (
        <div
            className={cn(
                'fixed inset-x-3 bottom-3 z-50 transition-all duration-500 ease-[cubic-bezier(.2,.8,.2,1)] lg:hidden',
                show ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-[130%] opacity-0',
            )}
            style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
        >
            <div className="glass shadow-[0_20px_50px_-20px_rgba(7, 30, 61,0.5)] mx-auto flex max-w-md items-center gap-1 rounded-[1.4rem] p-1.5">
                {site.phone && (
                    <a href={`tel:${site.phone}`} className={item}>
                        <Phone className="text-brand size-[18px]" />
                        {u('call')}
                    </a>
                )}
                {site.whatsapp && (
                    <a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noreferrer" className={item}>
                        <MessageCircle className="size-[18px] text-[#25D366]" />
                        {u('whatsapp')}
                    </a>
                )}
                <button
                    onClick={() => navigate(header.cta_url || '/contact')}
                    className="bg-grad-deep shadow-[0_10px_25px_-10px_rgba(0, 76, 151,0.9)] flex flex-[1.3] items-center justify-center gap-2 rounded-2xl py-3.5 text-xs font-bold text-white transition active:scale-95"
                >
                    <CalendarCheck className="size-4" />
                    {t(header.cta_label) || u('book')}
                </button>
                <button onClick={openSearch} className={item}>
                    <Search className="text-ink size-[18px]" />
                    {u('conditions')}
                </button>
            </div>
        </div>
    );
}

/* ───────────── Desktop floating actions: WhatsApp + back-to-top ring ───────────── */

export function FloatingActions() {
    const { bundle, u } = useSite();
    const site = bundle.settings.site ?? {};
    const ring = useRef<SVGCircleElement>(null);
    const [show, setShow] = useState(false);
    const lenis = useLenis(({ scroll, progress }) => {
        setShow(scroll > 600);
        if (ring.current) ring.current.style.strokeDashoffset = String(126 - 126 * (progress || 0));
    });
    return (
        <div
            className={cn(
                'fixed end-5 bottom-5 z-50 hidden flex-col items-center gap-3 transition-all duration-500 lg:flex',
                show ? 'opacity-100' : 'pointer-events-none translate-y-6 opacity-0',
            )}
        >
            {site.whatsapp && (
                <a
                    href={`https://wa.me/${site.whatsapp}`}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={u('whatsapp')}
                    className="drop grid size-12 place-items-center bg-[#25D366] text-white shadow-[0_15px_35px_-12px_rgba(37,211,102,0.9)] transition hover:scale-110"
                >
                    <MessageCircle className="size-5" />
                </a>
            )}
            <button
                onClick={() => lenis?.scrollTo(0)}
                aria-label={u('top')}
                className="group shadow-[0_15px_35px_-15px_rgba(7, 30, 61,0.5)] relative grid size-12 place-items-center rounded-full bg-white"
            >
                <svg viewBox="0 0 44 44" className="absolute inset-0 -rotate-90">
                    <circle cx="22" cy="22" r="20" fill="none" stroke="#eaf5fb" strokeWidth="2.5" />
                    <circle
                        ref={ring}
                        cx="22"
                        cy="22"
                        r="20"
                        fill="none"
                        stroke="url(#ringGrad)"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeDasharray="126"
                        strokeDashoffset="126"
                    />
                    <defs>
                        <linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
                            <stop offset="0%" stopColor="#0097a9" />
                            <stop offset="100%" stopColor="#004c97" />
                        </linearGradient>
                    </defs>
                </svg>
                <ArrowUp className="text-ink size-4 transition-transform group-hover:-translate-y-0.5" />
            </button>
        </div>
    );
}
