import { cn } from '@/lib/utils';
import { ArrowUpRight, Search } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { gsap, useGSAP } from '../components/gsap';
import { Container, SiteLink } from '../components/primitives';
import { useSite } from '../context';
import { areas } from '../i18n';
import PageHero from '../sections/PageHero';
import type { Area } from '../types';

export default function ConditionsView() {
    const { bundle, t, u, locale, route } = useSite();
    const page = bundle.pages.conditions;
    const hero = page?.sections?.find((s) => s.type === 'page_hero')?.data ?? {};
    const initial = (route.query.get('area') as Area | null) ?? null;
    const [area, setArea] = useState<Area | null>(initial);
    const [q, setQ] = useState('');
    const gridRef = useRef<HTMLDivElement>(null);

    const list = useMemo(() => {
        const needle = q.trim().toLowerCase();
        return bundle.services.filter(
            (s) => (!area || s.area === area) && (!needle || `${t(s.title)} ${t(s.summary)}`.toLowerCase().includes(needle)),
        );
    }, [bundle.services, area, q, t]);

    useGSAP(
        () => {
            gsap.from('.cd-card', { y: 30, opacity: 0, stagger: 0.04, duration: 0.7, ease: 'power3.out' });
        },
        { scope: gridRef, dependencies: [area, q], revertOnUpdate: true },
    );

    return (
        <>
            <PageHero
                data={hero}
                aside={
                    <div className="hidden grid-cols-2 gap-2.5 lg:grid">
                        {areas.map((a) => {
                            const count = bundle.services.filter((s) => s.area === a.key).length;
                            const on = area === a.key;
                            return (
                                <button
                                    key={a.key}
                                    onClick={() => setArea(on ? null : a.key)}
                                    className={cn(
                                        'group flex items-center justify-between gap-3 rounded-2xl px-4 py-4 text-start transition-all duration-300',
                                        on ? 'text-ink bg-white' : 'glass-dark text-white hover:bg-white/15',
                                    )}
                                >
                                    <span>
                                        <span className="block text-sm font-bold">{a[locale]}</span>
                                        <span className={cn('mt-0.5 block text-xs', on ? 'text-ink/50' : 'text-white/50')}>
                                            {count} {u('conditionsIn')}
                                        </span>
                                    </span>
                                    <span
                                        className={cn(
                                            'drop grid size-8 shrink-0 place-items-center transition-transform duration-500 group-hover:rotate-12',
                                            on ? 'bg-grad-deep text-white' : 'bg-white/10',
                                        )}
                                    >
                                        <ArrowUpRight className="size-3.5 rtl:-scale-x-100" />
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                }
            >
                <div className="flex max-w-xl items-center gap-3 rounded-full bg-white px-5 py-3 shadow-[0_20px_50px_-30px_rgba(0,0,0,0.6)]">
                    <Search className="text-ink/40 size-5" />
                    <input
                        value={q}
                        onChange={(e) => setQ(e.target.value)}
                        placeholder={u('search')}
                        className="placeholder:text-ink/35 t-lead w-full bg-transparent outline-none"
                    />
                </div>
            </PageHero>
            <section className="bg-mist pt-8 pb-20 lg:pt-12 lg:pb-28">
                <Container>
                    <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-2 lg:hidden">
                        {[{ key: null as Area | null, label: u('all') }, ...areas.map((a) => ({ key: a.key as Area | null, label: a[locale] }))].map(
                            (a) => (
                                <button
                                    key={a.key ?? 'all'}
                                    onClick={() => setArea(a.key)}
                                    className={cn(
                                        'shrink-0 rounded-full px-4 py-2.5 text-[0.8rem] font-semibold transition',
                                        area === a.key ? 'bg-ink text-white' : 'text-ink/70 hover:text-ink bg-white',
                                    )}
                                >
                                    {a.label}
                                </button>
                            ),
                        )}
                    </div>
                    <div ref={gridRef} className="mt-6 grid gap-4 sm:grid-cols-2 lg:mt-0 lg:grid-cols-3 lg:gap-5">
                        {list.map((s) => (
                            <SiteLink
                                key={s.slug}
                                to={`/conditions/${s.slug}`}
                                className="cd-card group hover:shadow-[0_40px_80px_-50px_rgba(7, 30, 61,0.6)] relative flex flex-col overflow-hidden rounded-[1.5rem] bg-white p-6 transition-all duration-500 hover:-translate-y-1 sm:p-7"
                            >
                                <div className="bg-grad-deep absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                                <div className="relative flex items-center justify-between">
                                    <span className="bg-mist text-brand rounded-full px-3 py-1 text-xs font-bold transition group-hover:bg-white/20 group-hover:text-white">
                                        {areas.find((a) => a.key === s.area)?.[locale]}
                                    </span>
                                    <ArrowUpRight className="text-ink/30 size-5 transition-all duration-500 group-hover:rotate-45 group-hover:text-white rtl:-scale-x-100" />
                                </div>
                                <div className="relative mt-8">
                                    <h3 className="font-display text-ink text-xl leading-tight transition-colors group-hover:text-white sm:text-2xl">
                                        {t(s.title)}
                                    </h3>
                                    <p className="text-ink/60 mt-3 line-clamp-3 transition-colors group-hover:text-white/85">{t(s.summary)}</p>
                                </div>
                            </SiteLink>
                        ))}
                    </div>
                    {list.length === 0 && <p className="text-ink/50 t-lead mt-10 text-center lg:mt-14">{u('noResults')}</p>}
                </Container>
            </section>
        </>
    );
}
