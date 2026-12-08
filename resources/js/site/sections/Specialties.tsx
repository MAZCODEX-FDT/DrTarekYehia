import { ArrowUpRight } from 'lucide-react';
import { useRef } from 'react';
import { gsap, prefersReducedMotion, ScrollTrigger, useGSAP } from '../components/gsap';
import { Container, Eyebrow, Img, RevealHeading, SiteLink } from '../components/primitives';
import { useSite } from '../context';

/** Cards pin and stack as you scroll; earlier cards recede into a deck. */
export default function Specialties({ data }: { data: Record<string, any> }) {
    const { t, u } = useSite();
    const ref = useRef<HTMLElement>(null);
    const items: any[] = data.items ?? [];

    useGSAP(
        () => {
            if (prefersReducedMotion()) return;
            const cards = gsap.utils.toArray<HTMLElement>('.sp-card');
            cards.forEach((card, i) => {
                if (i === cards.length - 1) return;
                const st = { trigger: cards[i + 1], start: 'top bottom', end: 'top 18%', scrub: true };
                gsap.to(card.querySelector('.sp-inner'), { scale: 0.9 + i * 0.012, ease: 'none', scrollTrigger: st });
                gsap.to(card.querySelector('.sp-shade'), { opacity: 0.1, ease: 'none', scrollTrigger: { ...st } });
            });
            ScrollTrigger.refresh();
        },
        { scope: ref },
    );

    return (
        <section ref={ref} className="bg-mist relative py-28 lg:py-36">
            <Container>
                <div className="grid gap-6 lg:grid-cols-2 lg:items-end">
                    <div>
                        <Eyebrow>{t(data.eyebrow)}</Eyebrow>
                        <RevealHeading text={t(data.title)} className="text-ink mt-5 text-[clamp(2.6rem,5.2vw,4.8rem)]" />
                    </div>
                </div>
                <div className="mt-16 space-y-6">
                    {items.map((item, i) => (
                        <div key={i} className="sp-card sticky" style={{ top: `${96 + i * 14}px` }}>
                            <div className="sp-inner relative grid origin-top overflow-hidden rounded-[2.5rem] bg-white shadow-[0_40px_80px_-50px_rgba(6,24,46,0.5)] md:grid-cols-[1.1fr_1fr] lg:min-h-[460px]">
                                <div className="sp-shade bg-ink pointer-events-none absolute inset-0 z-10 opacity-0" />
                                <div className="flex flex-col justify-between gap-10 p-8 sm:p-12">
                                    <div className="flex items-center justify-between">
                                        <span className="font-display text-grad text-7xl leading-none">{String(i + 1).padStart(2, '0')}</span>
                                        <span className="drop bg-grad size-10" />
                                    </div>
                                    <div>
                                        <h3 className="font-display text-ink text-[clamp(2rem,3.6vw,3.4rem)] leading-tight">{t(item.title)}</h3>
                                        <p className="text-ink/60 mt-4 max-w-md text-lg leading-relaxed">{t(item.text)}</p>
                                        <SiteLink
                                            to={`/conditions?area=${item.area}`}
                                            className="group bg-ink mt-8 inline-flex items-center gap-3 rounded-full py-2 ps-5 pe-2 text-sm font-semibold text-white"
                                        >
                                            {u('explore')}
                                            <span className="grid size-9 place-items-center rounded-full bg-white/15 transition-transform duration-500 group-hover:rotate-45 rtl:-scale-x-100">
                                                <ArrowUpRight className="size-4" />
                                            </span>
                                        </SiteLink>
                                    </div>
                                </div>
                                <div className="relative min-h-[260px] overflow-hidden md:m-3 md:rounded-[2rem]">
                                    <Img src={item.image} alt={t(item.title)} className="absolute inset-0 size-full object-cover" />
                                    <div className="from-navy/50 to-sky/10 absolute inset-0 bg-gradient-to-tr via-transparent mix-blend-multiply" />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </Container>
        </section>
    );
}
