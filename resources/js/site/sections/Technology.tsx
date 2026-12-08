import SpotlightCard from '@/components/reactbits/SpotlightCard';
import { useRef } from 'react';
import { gsap, prefersReducedMotion, useGSAP } from '../components/gsap';
import { Container, Eyebrow, Img, RevealHeading, useReveal } from '../components/primitives';
import { useSite } from '../context';

export default function Technology({ data }: { data: Record<string, any> }) {
    const { t } = useSite();
    const ref = useRef<HTMLElement>(null);
    useReveal(ref);
    useGSAP(
        () => {
            if (prefersReducedMotion()) return;
            gsap.fromTo(
                '.tech-media',
                { clipPath: 'inset(18% 22% 18% 22% round 48px)' },
                {
                    clipPath: 'inset(0% 0% 0% 0% round 32px)',
                    ease: 'none',
                    scrollTrigger: { trigger: '.tech-media', start: 'top 85%', end: 'top 20%', scrub: true },
                },
            );
            gsap.fromTo(
                '.tech-media img',
                { scale: 1.3 },
                { scale: 1, ease: 'none', scrollTrigger: { trigger: '.tech-media', start: 'top bottom', end: 'bottom top', scrub: true } },
            );
        },
        { scope: ref },
    );
    const items: any[] = data.items ?? [];
    return (
        <section ref={ref} className="grain bg-ink relative overflow-hidden py-28 text-white lg:py-36">
            <div className="drop bg-grad-deep pointer-events-none absolute -start-40 top-40 size-[40rem] opacity-20 blur-[140px]" />
            <Container className="relative">
                <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-end">
                    <div>
                        <Eyebrow light>{t(data.eyebrow)}</Eyebrow>
                        <RevealHeading text={t(data.title)} className="mt-5 text-[clamp(2.6rem,5.4vw,5rem)]" />
                    </div>
                    <p data-reveal className="max-w-md text-lg text-white/60">
                        {t(data.text)}
                    </p>
                </div>
                <div className="tech-media relative mt-16 aspect-[16/8] overflow-hidden rounded-[2rem]">
                    <Img src={data.image} alt="" className="size-full object-cover" />
                    <div className="from-ink/80 via-ink/10 absolute inset-0 bg-gradient-to-t to-transparent" />
                </div>
                <div className="relative -mt-24 grid gap-4 px-2 sm:grid-cols-2 lg:-mt-32 lg:grid-cols-4 lg:px-8">
                    {items.map((item, i) => (
                        <div key={i} data-reveal data-reveal-delay={i * 0.08}>
                            <SpotlightCard
                                theme="dark"
                                spotlightColor="rgba(109, 204, 195, 0.35)"
                                className="!bg-navy/70 h-full !rounded-[1.75rem] backdrop-blur-xl"
                            >
                                <div className="p-6">
                                    <span className="text-teal text-xs font-bold">0{i + 1}</span>
                                    <h3 className="mt-6 text-lg leading-snug font-bold">{t(item.title)}</h3>
                                    <p className="mt-3 text-sm leading-relaxed text-white/60">{t(item.text)}</p>
                                </div>
                            </SpotlightCard>
                        </div>
                    ))}
                </div>
            </Container>
        </section>
    );
}
