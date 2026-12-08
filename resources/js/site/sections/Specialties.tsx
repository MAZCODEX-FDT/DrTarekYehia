import { ArrowUpRight } from 'lucide-react';
import { useRef } from 'react';
import { gsap, prefersReducedMotion, ScrollTrigger, useGSAP } from '../components/gsap';
import { Container, Eyebrow, Img, Rail, RevealHeading, SiteLink, useReveal } from '../components/primitives';
import { useSite } from '../context';

/** Phones: a swipeable card rail. Desktop: cards pin and stack into a deck as you scroll. */
export default function Specialties({ data }: { data: Record<string, any> }) {
    const { t, u } = useSite();
    const ref = useRef<HTMLElement>(null);
    const items: any[] = data.items ?? [];
    useReveal(ref);

    useGSAP(
        () => {
            if (prefersReducedMotion()) return;
            const mm = gsap.matchMedia();
            mm.add('(min-width: 1024px)', () => {
                const cards = gsap.utils.toArray<HTMLElement>('.sp-card');
                cards.forEach((card, i) => {
                    if (i === cards.length - 1) return;
                    const st = { trigger: cards[i + 1], start: 'top bottom', end: 'top 18%', scrub: true };
                    gsap.to(card.querySelector('.sp-inner'), { scale: 0.9 + i * 0.012, ease: 'none', scrollTrigger: st });
                    gsap.to(card.querySelector('.sp-shade'), { opacity: 0.1, ease: 'none', scrollTrigger: { ...st } });
                });
                ScrollTrigger.refresh();
            });
            return () => mm.revert();
        },
        { scope: ref },
    );

    const explore = (area: string, dark = true) => (
        <SiteLink
            to={`/conditions?area=${area}`}
            className={`group inline-flex items-center gap-2 rounded-full py-1.5 ps-4 pe-1.5 text-xs font-semibold ${dark ? 'bg-ink text-white' : 'bg-mist text-ink'}`}
        >
            {u('explore')}
            <span
                className={`grid size-7 place-items-center rounded-full transition-transform duration-500 group-hover:rotate-45 rtl:-scale-x-100 ${dark ? 'bg-white/15' : 'bg-ink text-white'}`}
            >
                <ArrowUpRight className="size-3.5" />
            </span>
        </SiteLink>
    );

    return (
        <section ref={ref} className="bg-mist sec relative">
            <Container>
                <Eyebrow>{t(data.eyebrow)}</Eyebrow>
                <RevealHeading text={t(data.title)} className="text-ink t-h2 mt-4 max-w-2xl" />

                {/* phones & tablets */}
                <Rail className="mt-8 lg:hidden" grid="md:grid-cols-2">
                    {items.map((item, i) => (
                        <article
                            key={i}
                            data-reveal
                            data-reveal-delay={i * 0.06}
                            className="shadow-[0_24px_50px_-40px_rgba(7, 30, 61,0.6)] flex h-full flex-col overflow-hidden rounded-[1.5rem] bg-white p-2"
                        >
                            <div className="bg-fog relative aspect-[16/11] overflow-hidden rounded-[1.1rem]">
                                <Img src={item.image} alt={t(item.title)} className="absolute inset-0 size-full object-cover" />
                                <div className="from-navy/60 absolute inset-0 bg-gradient-to-t via-transparent to-transparent" />
                                <span className="glass text-ink absolute start-3 top-3 rounded-full px-2.5 py-0.5 text-[0.7rem] font-bold">
                                    {String(i + 1).padStart(2, '0')}
                                </span>
                            </div>
                            <div className="flex flex-1 flex-col p-4">
                                <h3 className="font-display text-ink text-lg">{t(item.title)}</h3>
                                <p className="text-ink/60 mt-1.5 line-clamp-3 flex-1 text-sm leading-relaxed">{t(item.text)}</p>
                                <div className="mt-4">{explore(item.area, false)}</div>
                            </div>
                        </article>
                    ))}
                </Rail>

                {/* desktop deck */}
                <div className="mt-12 hidden space-y-6 lg:block">
                    {items.map((item, i) => (
                        <div key={i} className="sp-card sticky" style={{ top: `${96 + i * 14}px` }}>
                            <div className="sp-inner shadow-[0_40px_80px_-50px_rgba(7, 30, 61,0.5)] relative grid min-h-[400px] origin-top grid-cols-[1.1fr_1fr] overflow-hidden rounded-[2rem] bg-white">
                                <div className="sp-shade bg-ink pointer-events-none absolute inset-0 z-10 opacity-0" />
                                <div className="flex flex-col justify-between gap-8 p-10">
                                    <div className="flex items-center justify-between">
                                        <span className="font-display text-grad text-5xl leading-none">{String(i + 1).padStart(2, '0')}</span>
                                        <span className="drop bg-grad size-8" />
                                    </div>
                                    <div>
                                        <h3 className="font-display text-ink t-h3">{t(item.title)}</h3>
                                        <p className="text-ink/60 t-lead mt-3 max-w-md">{t(item.text)}</p>
                                        <div className="mt-6">{explore(item.area)}</div>
                                    </div>
                                </div>
                                <div className="relative m-3 overflow-hidden rounded-[1.5rem]">
                                    <Img src={item.image} alt={t(item.title)} className="absolute inset-0 size-full object-cover" />
                                    <div className="from-navy/50 to-brand/10 absolute inset-0 bg-gradient-to-tr via-transparent mix-blend-multiply" />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </Container>
        </section>
    );
}
