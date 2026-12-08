import { cn } from '@/lib/utils';
import { ArrowUpRight, Check, Sparkles } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { gsap, useGSAP } from '../components/gsap';
import { Button, Container, Eyebrow, RevealHeading, SiteLink, useReveal } from '../components/primitives';
import { useSite } from '../context';

/** Symptom finder: tap symptoms, see the conditions they most often point to. */
export default function Finder({ data }: { data: Record<string, any> }) {
    const { t, u, bundle } = useSite();
    const ref = useRef<HTMLElement>(null);
    const listRef = useRef<HTMLDivElement>(null);
    const [picked, setPicked] = useState<number[]>([]);
    useReveal(ref);
    const items: any[] = useMemo(() => data.items ?? [], [data.items]);

    const matches = useMemo(() => {
        const score = new Map<string, number>();
        picked.forEach((i) =>
            String(items[i]?.slugs ?? '')
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean)
                .forEach((slug) => score.set(slug, (score.get(slug) ?? 0) + 1)),
        );
        return [...score.entries()]
            .sort((a, b) => b[1] - a[1])
            .map(([slug, n]) => ({ service: bundle.services.find((s) => s.slug === slug), n }))
            .filter((m) => m.service)
            .slice(0, 4);
    }, [picked, items, bundle.services]);

    useGSAP(
        () => {
            gsap.from('.fd-match', { y: 16, opacity: 0, stagger: 0.06, duration: 0.5, ease: 'power3.out' });
        },
        { scope: listRef, dependencies: [picked.join(',')], revertOnUpdate: true },
    );

    const toggle = (i: number) => setPicked((p) => (p.includes(i) ? p.filter((x) => x !== i) : [...p, i]));
    const max = Math.max(1, ...matches.map((m) => m.n));

    return (
        <section ref={ref} className="sec bg-aqua pattern-dots relative overflow-hidden">
            <div className="drop bg-grad pointer-events-none absolute -start-24 top-10 size-64 opacity-15 blur-3xl" />
            <Container className="relative grid gap-8 lg:grid-cols-[1fr_1fr] lg:gap-14">
                <div>
                    <Eyebrow>{t(data.eyebrow)}</Eyebrow>
                    <RevealHeading text={t(data.title)} className="text-ink t-h2 mt-4" />
                    {t(data.subtitle) && (
                        <p data-reveal className="text-ink/60 t-lead mt-4 max-w-lg">
                            {t(data.subtitle)}
                        </p>
                    )}
                    <div data-reveal className="mt-6 flex items-center justify-between">
                        <p className="text-ink/45 text-xs font-bold">{u('finderPick')}</p>
                        {picked.length > 0 && (
                            <button onClick={() => setPicked([])} className="text-brand text-xs font-bold">
                                {u('clear')}
                            </button>
                        )}
                    </div>
                    <div data-reveal className="mt-3 flex flex-wrap gap-2">
                        {items.map((item, i) => {
                            const on = picked.includes(i);
                            return (
                                <button
                                    key={i}
                                    onClick={() => toggle(i)}
                                    aria-pressed={on}
                                    className={cn(
                                        'inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[0.8rem] font-semibold transition-all duration-300 active:scale-95',
                                        on
                                            ? 'bg-ink shadow-[0_10px_25px_-12px_rgba(7, 30, 61,0.8)] text-white'
                                            : 'text-ink/75 ring-ink/10 hover:ring-ink/25 bg-white ring-1',
                                    )}
                                >
                                    <span
                                        className={cn(
                                            'grid size-4 place-items-center rounded-full transition-all',
                                            on ? 'bg-grad scale-100' : 'bg-mist scale-90',
                                        )}
                                    >
                                        {on && <Check className="size-2.5" strokeWidth={3} />}
                                    </span>
                                    {t(item.label)}
                                </button>
                            );
                        })}
                    </div>
                </div>

                <div data-reveal className="shadow-[0_30px_70px_-50px_rgba(7, 30, 61,0.6)] rounded-[1.5rem] bg-white p-4 sm:p-6 lg:self-start">
                    <p className="text-ink flex items-center gap-2 text-sm font-bold">
                        <Sparkles className="text-teal size-4" /> {u('finderMatches')}
                    </p>
                    <div ref={listRef} className="mt-4 space-y-2">
                        {matches.length === 0 && (
                            <p className="text-ink/45 bg-mist/60 rounded-2xl px-4 py-8 text-center text-sm">{u('finderEmpty')}</p>
                        )}
                        {matches.map(({ service, n }) => (
                            <SiteLink
                                key={service!.slug}
                                to={`/conditions/${service!.slug}`}
                                className="fd-match group hover:bg-mist flex items-center gap-3 rounded-2xl p-3 transition-colors"
                            >
                                <span className="min-w-0 flex-1">
                                    <span className="text-ink block text-sm font-bold">{t(service!.title)}</span>
                                    <span className="bg-mist mt-2 block h-1.5 overflow-hidden rounded-full">
                                        <span
                                            className="bg-grad block h-full rounded-full transition-all duration-700"
                                            style={{ width: `${(n / max) * 100}%` }}
                                        />
                                    </span>
                                </span>
                                <span className="bg-mist group-hover:bg-ink grid size-8 shrink-0 place-items-center rounded-full transition-all duration-500 group-hover:rotate-45 group-hover:text-white rtl:-scale-x-100">
                                    <ArrowUpRight className="size-3.5" />
                                </span>
                            </SiteLink>
                        ))}
                    </div>
                    <p className="text-ink/45 mt-4 text-[0.72rem] leading-relaxed">{u('finderNote')}</p>
                    {matches.length > 0 && (
                        <div className="mt-4">
                            <Button to="/contact" magnetic={false}>
                                {u('bookVisit')}
                            </Button>
                        </div>
                    )}
                </div>
            </Container>
        </section>
    );
}
