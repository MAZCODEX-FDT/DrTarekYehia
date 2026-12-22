import { cn } from '@/lib/utils';
import { useLenis } from 'lenis/react';
import { ChevronDown, Menu as MenuIcon, Phone, Search, UserRound, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useSite } from '../context';
import type { MenuItem } from '../types';
import { openSearch } from './Extras';
import { gsap, useGSAP } from './gsap';
import { Button, Img, SiteLink } from './primitives';

export default function Header() {
    const { bundle, t, u, locale, route, href, navigate, mode } = useSite();
    const site = bundle.settings.site ?? {};
    const header = bundle.settings.header ?? {};
    const items: MenuItem[] = bundle.menus.header ?? [];
    const [scrolled, setScrolled] = useState(false);
    const [hidden, setHidden] = useState(false);
    const [open, setOpen] = useState(false);
    const lenis = useLenis(({ scroll, direction }) => {
        setScrolled(scroll > 40);
        setHidden(scroll > 400 && direction === 1 && !open);
    });

    useEffect(() => {
        setOpen(false);
    }, [route.path]);

    useEffect(() => {
        if (open) lenis?.stop();
        else lenis?.start();
    }, [open, lenis]);

    const otherLocale = locale === 'en' ? 'ar' : 'en';
    const query = route.query.toString();
    const switchTo = `${route.path}${query ? `?${query}` : ''}`;
    const isActive = (url: string) => url !== '/' && route.path.startsWith(url.split('?')[0]);
    const announcement = t(header.announcement);

    return (
        <>
            {announcement && <div className="bg-grad-deep relative z-50 px-4 py-2 text-center text-xs font-semibold text-white">{announcement}</div>}
            <header
                className={cn(
                    'fixed inset-x-0 top-0 z-50 transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)]',
                    hidden && '-translate-y-full',
                    announcement && !scrolled && 'top-8',
                )}
            >
                <div className="mx-auto max-w-[1400px] px-3 pt-3 sm:px-5">
                    <div
                        className={cn(
                            'flex items-center justify-between gap-4 rounded-full py-2 ps-2 pe-2 transition-all duration-500 sm:ps-3',
                            scrolled || route.path !== '/' ? 'glass shadow-[0_20px_50px_-30px_rgba(7, 30, 61,0.45)]' : 'bg-transparent',
                        )}
                    >
                        <SiteLink to="/" className="flex shrink-0 items-center gap-3" aria-label={t(site.name)}>
                            <Img src={site.logo} alt="" className="size-11 rounded-full bg-white object-contain p-0.5 shadow-sm sm:size-14" />
                            <span className="leading-tight max-[379px]:hidden lg:max-[1339px]:hidden">
                                <span className="text-ink block text-[1.05rem] font-bold tracking-tight whitespace-nowrap md:text-xl rtl:leading-normal rtl:tracking-normal">
                                    {t(header.brand_name) || t(site.name)}
                                </span>
                                <span className="text-ink/65 block text-[0.8rem] font-medium whitespace-nowrap md:text-[0.95rem]">
                                    {t(header.brand_title)}
                                </span>
                            </span>
                        </SiteLink>

                        <nav className="hidden items-center gap-0.5 lg:flex">
                            {items.map((item, i) => (
                                <NavItem key={i} item={item} active={isActive(item.url)} />
                            ))}
                        </nav>

                        <div className="flex items-center gap-1.5 sm:gap-2">
                            <button
                                onClick={openSearch}
                                className="text-ink ring-ink/10 grid size-10 place-items-center rounded-full ring-1 transition hover:bg-white"
                                aria-label={u('quickSearch')}
                            >
                                <Search className="size-4" />
                            </button>
                            <a
                                href={href(switchTo, otherLocale)}
                                onClick={(e) => {
                                    e.preventDefault();
                                    navigate(switchTo, otherLocale);
                                }}
                                className="text-ink ring-ink/10 grid h-10 min-w-10 place-items-center rounded-full px-3 text-sm font-bold ring-1 transition hover:bg-white"
                                lang={otherLocale}
                            >
                                {otherLocale === 'ar' ? 'ع' : 'EN'}
                            </a>
                            {header.show_phone && site.phone && (
                                <a
                                    href={`tel:${site.phone}`}
                                    className="text-ink ring-ink/10 hidden size-10 place-items-center rounded-full ring-1 transition hover:bg-white xl:grid"
                                    aria-label={u('call')}
                                >
                                    <Phone className="size-4" />
                                </a>
                            )}
                            {mode === 'laravel' && (
                                <a
                                    href={`/login?lang=${locale}`}
                                    rel="nofollow"
                                    className="text-ink ring-ink/10 hidden h-10 min-w-10 items-center justify-center gap-2 rounded-full text-sm font-bold ring-1 transition hover:bg-white min-[1440px]:px-4 sm:inline-flex"
                                    aria-label={u('staffLogin')}
                                    title={u('staffLogin')}
                                >
                                    <UserRound className="size-4" />
                                    <span className="hidden whitespace-nowrap min-[1440px]:inline">{u('login')}</span>
                                </a>
                            )}
                            <div className="hidden sm:block">
                                <Button to={header.cta_url || '/contact'} magnetic={false} className="py-1.5 text-sm whitespace-nowrap">
                                    {t(header.cta_label) || u('bookVisit')}
                                </Button>
                            </div>
                            <button
                                onClick={() => setOpen(true)}
                                className="bg-ink grid size-10 place-items-center rounded-full text-white lg:hidden"
                                aria-label={u('menu')}
                            >
                                <MenuIcon className="size-5" />
                            </button>
                        </div>
                    </div>
                </div>
            </header>
            <MobileMenu open={open} onClose={() => setOpen(false)} items={items} />
        </>
    );
}

function NavItem({ item, active }: { item: MenuItem; active: boolean }) {
    const { t } = useSite();
    const [open, setOpen] = useState(false);
    const hasChildren = !!item.children?.length;
    return (
        <div className="relative" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
            <SiteLink
                to={item.url || '#'}
                className={cn(
                    'relative flex items-center gap-1 rounded-full px-1.5 py-2 text-[0.85rem] font-semibold transition-colors min-[1100px]:px-2.5 xl:px-3',
                    active ? 'text-brand' : 'text-ink/75 hover:text-ink',
                )}
            >
                {t(item.label)}
                {hasChildren && <ChevronDown className={cn('size-3.5 transition-transform', open && 'rotate-180')} />}
                {active && <span className="bg-coral absolute inset-x-4 -bottom-0.5 h-[3px] rounded-full" />}
            </SiteLink>
            {hasChildren && (
                <div
                    className={cn(
                        'absolute start-1/2 top-full pt-3 transition-all duration-300 ltr:-translate-x-1/2 rtl:translate-x-1/2',
                        open ? 'visible translate-y-0 opacity-100' : 'invisible -translate-y-2 opacity-0',
                    )}
                >
                    <div className="glass shadow-[0_30px_70px_-30px_rgba(7, 30, 61,0.45)] grid w-[26rem] grid-cols-2 gap-1 rounded-[1.75rem] p-2">
                        {item.children!.map((c, i) => (
                            <SiteLink
                                key={i}
                                to={c.url}
                                className="group text-ink/80 hover:text-ink flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition hover:bg-white"
                            >
                                <span className="drop bg-grad size-2.5 transition-transform duration-300 group-hover:scale-150" />
                                {t(c.label)}
                            </SiteLink>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

function MobileMenu({ open, onClose, items }: { open: boolean; onClose: () => void; items: MenuItem[] }) {
    const { t, u, bundle, locale, mode } = useSite();
    const site = bundle.settings.site ?? {};
    const ref = useRef<HTMLDivElement>(null);
    const tl = useRef<gsap.core.Timeline | null>(null);

    useGSAP(
        () => {
            tl.current = gsap
                .timeline({ paused: true })
                .set(ref.current, { autoAlpha: 1 })
                .fromTo('.mm-bg', { clipPath: 'circle(0% at 92% 4%)' }, { clipPath: 'circle(150% at 92% 4%)', duration: 0.9, ease: 'expo.inOut' })
                .from('.mm-link', { yPercent: 120, opacity: 0, stagger: 0.06, duration: 0.8, ease: 'expo.out' }, '-=0.4')
                .from('.mm-foot', { opacity: 0, y: 20, duration: 0.5 }, '-=0.5');
        },
        { scope: ref },
    );

    useEffect(() => {
        if (!tl.current) return;
        if (open) tl.current.timeScale(1).play();
        else tl.current.timeScale(1.6).reverse();
    }, [open]);

    return (
        <div ref={ref} className="invisible fixed inset-0 z-[60] opacity-0 lg:hidden" aria-hidden={!open}>
            <div className="mm-bg bg-ink absolute inset-0 overflow-hidden">
                <div className="drop bg-grad-deep absolute -end-24 -top-24 size-[28rem] opacity-60 blur-3xl" />
            </div>
            <div className="relative flex h-full flex-col px-6 pt-6 pb-10 text-white">
                <div className="flex justify-end">
                    <button onClick={onClose} className="grid size-12 place-items-center rounded-full bg-white/10" aria-label={u('close')}>
                        <X className="size-5" />
                    </button>
                </div>
                <nav className="-me-2 mt-6 flex min-h-0 flex-1 flex-col overflow-y-auto pe-2" data-lenis-prevent>
                    {[{ label: { en: 'Home', ar: 'الرئيسية' }, url: '/' }, ...items].map((item, i) => (
                        <MobileItem key={i} item={item} onClose={onClose} />
                    ))}
                </nav>
                <div className="mm-foot mt-4 flex shrink-0 flex-col gap-2 border-t border-white/10 pt-6 text-sm text-white/70">
                    {site.phone && (
                        <a href={`tel:${site.phone}`} className="text-xl font-semibold text-white" dir="ltr">
                            {site.phone}
                        </a>
                    )}
                    <span>{t(site.address)}</span>
                    {mode === 'laravel' && (
                        <a
                            href={`/login?lang=${locale}`}
                            rel="nofollow"
                            className="mt-2 inline-flex items-center gap-2 self-start rounded-full bg-white/10 px-5 py-2.5 font-bold text-white"
                        >
                            <UserRound className="size-4" />
                            {u('staffLogin')}
                        </a>
                    )}
                </div>
            </div>
        </div>
    );
}

function MobileItem({ item, onClose }: { item: MenuItem; onClose: () => void }) {
    const { t } = useSite();
    const [expanded, setExpanded] = useState(false);
    const kids = item.children ?? [];
    return (
        <div className="shrink-0 border-b border-white/10">
            <div className="mm-link flex items-center justify-between gap-3">
                <SiteLink to={item.url || '#'} onClick={onClose} className="font-display block py-3 text-[1.6rem] leading-[1.2] rtl:leading-[1.7]">
                    {t(item.label)}
                </SiteLink>
                {kids.length > 0 && (
                    <button
                        type="button"
                        onClick={() => setExpanded((v) => !v)}
                        aria-expanded={expanded}
                        aria-label={t(item.label)}
                        className="grid size-10 shrink-0 place-items-center rounded-full bg-white/10"
                    >
                        <ChevronDown className={cn('size-4 transition-transform duration-300', expanded && 'rotate-180')} />
                    </button>
                )}
            </div>
            {kids.length > 0 && (
                <div className={cn('grid transition-[grid-template-rows] duration-300 ease-out', expanded ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')}>
                    <div className="overflow-hidden">
                        <div className="flex flex-wrap gap-2 pt-1 pb-4">
                            {kids.map((c, j) => (
                                <SiteLink key={j} to={c.url} onClick={onClose} className="rounded-full bg-white/10 px-4 py-2 text-sm">
                                    {t(c.label)}
                                </SiteLink>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
