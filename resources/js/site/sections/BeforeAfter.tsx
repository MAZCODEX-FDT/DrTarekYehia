import { cn } from '@/lib/utils';
import { ImageOff, ShieldCheck } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import CompareSlider from '../components/CompareSlider';
import { gsap, useGSAP } from '../components/gsap';
import { Button, Container, Eyebrow, Rail, RevealHeading, useReveal } from '../components/primitives';
import { useSite } from '../context';
import { caseCategories } from '../i18n';

/** Categorized before & after results with drag-to-compare sliders. */
export default function BeforeAfter({ data }: { data: Record<string, any> }) {
    const { t, u, bundle, locale } = useSite();
    const ref = useRef<HTMLElement>(null);
    const listRef = useRef<HTMLDivElement>(null);
    const [cat, setCat] = useState<string | null>(null);
    useReveal(ref);

    const all = useMemo(() => bundle.cases ?? [], [bundle.cases]);
    const cats = caseCategories.filter((c) => all.some((x) => x.category === c.key));
    const limit = Number(data.limit ?? 0);
    const list = useMemo(() => {
        const l = all.filter((c) => !cat || c.category === cat);
        return limit > 0 ? l.slice(0, limit) : l;
    }, [all, cat, limit]);

    useGSAP(
        () => {
            gsap.from('.ba-card', { y: 24, opacity: 0, stagger: 0.06, duration: 0.6, ease: 'power3.out' });
        },
        { scope: listRef, dependencies: [cat], revertOnUpdate: true },
    );

    return (
        <section ref={ref} className="sec bg-skyish relative overflow-hidden">
            <Container>
                <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
                    <div className="max-w-2xl">
                        <Eyebrow>{t(data.eyebrow)}</Eyebrow>
                        <RevealHeading text={t(data.title)} className="text-ink t-h2 mt-4" />
                        {t(data.subtitle) && (
                            <p data-reveal className="text-ink/60 t-lead mt-4">
                                {t(data.subtitle)}
                            </p>
                        )}
                    </div>
                    {data.show_link && all.length > 0 && (
                        <div data-reveal>
                            <Button to="/results" variant="dark" magnetic={false}>
                                {u('allResults')}
                            </Button>
                        </div>
                    )}
                </div>

                {cats.length > 1 && (
                    <div data-reveal className="no-scrollbar -mx-5 mt-7 flex gap-2 overflow-x-auto px-5 pb-1">
                        {[
                            { key: null as string | null, label: u('all') },
                            ...cats.map((c) => ({ key: c.key as string | null, label: c[locale] })),
                        ].map((c) => (
                            <button
                                key={c.key ?? 'all'}
                                onClick={() => setCat(c.key)}
                                className={cn(
                                    'shrink-0 rounded-full px-4 py-2.5 text-[0.8rem] font-semibold transition',
                                    cat === c.key ? 'bg-ink text-white' : 'text-ink/70 hover:text-ink bg-white',
                                )}
                            >
                                {c.label}
                            </button>
                        ))}
                    </div>
                )}

                <div ref={listRef} className="mt-7 lg:mt-10">
                    {list.length === 0 ? (
                        <div data-reveal className="flex flex-col items-center gap-3 rounded-[1.5rem] bg-white px-6 py-14 text-center">
                            <span className="bg-mist text-brand grid size-12 place-items-center rounded-full">
                                <ImageOff className="size-5" />
                            </span>
                            <p className="text-ink/60 max-w-md text-sm">{u('casesEmpty')}</p>
                        </div>
                    ) : (
                        <Rail grid="md:grid-cols-2 lg:grid-cols-3" item="w-[86%] sm:w-[60%]">
                            {list.map((c, i) => (
                                <figure key={`${c.category}-${i}`} className="ba-card h-full overflow-hidden rounded-[1.5rem] bg-white p-2">
                                    <div className="overflow-hidden rounded-[1.1rem]">
                                        <CompareSlider before={c.before_image} after={c.after_image} alt={t(c.title)} />
                                    </div>
                                    <figcaption className="p-4">
                                        <span className="text-brand text-[0.65rem] font-bold tracking-[0.16em] uppercase rtl:tracking-normal">
                                            {caseCategories.find((x) => x.key === c.category)?.[locale]}
                                        </span>
                                        <p className="text-ink mt-1 text-[0.95rem] font-bold">{t(c.title)}</p>
                                        {c.caption && t(c.caption) && <p className="text-ink/55 mt-1 text-sm">{t(c.caption)}</p>}
                                    </figcaption>
                                </figure>
                            ))}
                        </Rail>
                    )}
                </div>
                <p data-reveal className="text-ink/45 mt-6 flex items-center gap-2 text-xs">
                    <ShieldCheck className="text-teal size-4 shrink-0" />
                    {u('resultsNote')}
                </p>
            </Container>
        </section>
    );
}
