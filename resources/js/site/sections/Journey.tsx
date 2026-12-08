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
        <section ref={ref} className="bg-white py-28 lg:py-36">
            <Container>
                <div className="mx-auto max-w-3xl text-center">
                    <Eyebrow className="justify-center">{t(data.eyebrow)}</Eyebrow>
                    <RevealHeading text={t(data.title)} className="text-ink mt-5 text-[clamp(2.4rem,5vw,4.6rem)]" />
                </div>
                <div className="jr-steps relative mt-20 grid gap-12 md:grid-cols-4 md:gap-6">
                    <div className="bg-fog absolute inset-x-[12%] top-8 hidden h-[2px] md:block">
                        <div className="jr-line bg-grad h-full origin-left rtl:origin-right" />
                    </div>
                    {items.map((item, i) => (
                        <div key={i} className="relative text-center" data-reveal data-reveal-delay={i * 0.1}>
                            <div className="jr-dot drop bg-grad-deep relative mx-auto grid size-16 place-items-center text-lg font-bold text-white shadow-[0_20px_40px_-15px_rgba(0,174,239,0.7)]">
                                {i + 1}
                            </div>
                            <p className="text-ink/40 mt-6 text-xs font-bold tracking-[0.2em] uppercase rtl:tracking-normal">
                                {u('step')} {i + 1}
                            </p>
                            <h3 className="font-display text-ink mt-2 text-4xl">{t(item.title)}</h3>
                            <p className="text-ink/60 mx-auto mt-3 max-w-xs leading-relaxed">{t(item.text)}</p>
                        </div>
                    ))}
                </div>
            </Container>
        </section>
    );
}
