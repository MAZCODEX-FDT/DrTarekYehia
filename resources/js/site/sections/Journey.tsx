import { useRef } from 'react';
import { gsap, prefersReducedMotion, useGSAP } from '../components/gsap';
import { Container, Eyebrow, RevealHeading, useReveal } from '../components/primitives';
import { useSite } from '../context';

export default function Journey({ data }: { data: Record<string, any> }) {
    const { t, u } = useSite();
    const ref = useRef<HTMLElement>(null);
    useReveal(ref);
    useGSAP(
        () => {
            if (prefersReducedMotion()) return;
            gsap.fromTo(
                '.jr-line',
                { scaleX: 0 },
                { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.jr-steps', start: 'top 75%', end: 'bottom 55%', scrub: true } },
            );
            gsap.from('.jr-dot', {
                scale: 0,
                stagger: 0.2,
                ease: 'back.out(2)',
                duration: 0.8,
                scrollTrigger: { trigger: '.jr-steps', start: 'top 75%' },
            });
        },
        { scope: ref },
    );
    const items: any[] = data.items ?? [];
    return (
        <section ref={ref} className="sec bg-aqua pattern-dots relative overflow-hidden">
            <Container>
                <div className="mx-auto max-w-3xl text-center">
                    <Eyebrow className="justify-center">{t(data.eyebrow)}</Eyebrow>
                    <RevealHeading text={t(data.title)} className="text-ink t-h2 mt-4" />
                </div>
                <div className="jr-steps relative mt-10 grid gap-8 md:grid-cols-4 md:gap-6 lg:mt-16">
                    <div className="bg-fog absolute inset-x-[12%] top-8 hidden h-[2px] md:block">
                        <div className="jr-line bg-grad h-full origin-left rtl:origin-right" />
                    </div>
                    {items.map((item, i) => (
                        <div
                            key={i}
                            className="relative flex items-start gap-4 text-start md:block md:text-center"
                            data-reveal
                            data-reveal-delay={i * 0.1}
                        >
                            <div className="jr-dot drop bg-grad-deep relative grid size-12 shrink-0 place-items-center text-base font-bold text-white shadow-[0_20px_40px_-15px_rgba(32,100,182,0.55)] md:mx-auto md:size-16 md:text-lg">
                                {i + 1}
                            </div>
                            <div>
                                <p className="text-ink/40 text-[0.7rem] font-bold tracking-[0.2em] uppercase md:mt-6 md:text-xs rtl:tracking-normal">
                                    {u('step')} {i + 1}
                                </p>
                                <h3 className="font-display text-ink mt-1 text-xl md:mt-2 md:text-2xl">{t(item.title)}</h3>
                                <p className="text-ink/60 mt-1.5 max-w-xs text-sm leading-relaxed md:mx-auto md:mt-3 md:text-base">{t(item.text)}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </Container>
        </section>
    );
}
