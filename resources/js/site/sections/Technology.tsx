import SpotlightCard from '@/components/reactbits/SpotlightCard';
import { useRef } from 'react';
import { gsap, prefersReducedMotion, useGSAP } from '../components/gsap';
import { Container, Eyebrow, Img, Rail, RevealHeading, useReveal } from '../components/primitives';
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
        <section ref={ref} className="grain bg-navy-grad relative overflow-hidden py-28 text-white lg:py-36">
            <div className="drop bg-grad-deep pointer-events-none absolute -start-40 top-40 size-[40rem] opacity-20 blur-[140px]" />
            <Container className="relative">
                <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-end">
                    <div>
                        <Eyebrow light>{t(data.eyebrow)}</Eyebrow>
                        <RevealHeading text={t(data.title)} className="t-h2 mt-4" />
                    </div>
                    <p data-reveal className="t-lead max-w-md text-white/60">
                        {t(data.text)}
                    </p>
                </div>
                <div className="tech-media relative mt-8 aspect-[4/3] overflow-hidden rounded-[2rem] sm:aspect-[16/8] lg:mt-12">
                    <Img src={data.image} alt="" className="size-full object-cover" />
                    <div className="from-ink/80 via-ink/10 absolute inset-0 bg-gradient-to-t to-transparent" />
                </div>
                <Rail className="relative mt-5 md:-mt-24 md:px-2 lg:-mt-32 lg:px-8" grid="md:grid-cols-2 lg:grid-cols-4">
                    {items.map((item, i) => (
                        <div key={i} data-reveal data-reveal-delay={i * 0.08} className="h-full">
                            <SpotlightCard
                                theme="dark"
                                spotlightColor="rgba(0, 151, 169, 0.35)"
                                className="h-full !rounded-[1.75rem] !bg-white/10 backdrop-blur-xl"
                            >
                                <div className="p-5 sm:p-6">
                                    <span className="text-sky text-xs font-bold">0{i + 1}</span>
                                    <h3 className="mt-4 text-base leading-snug font-bold">{t(item.title)}</h3>
                                    <p className="mt-3 text-sm leading-relaxed text-white/60">{t(item.text)}</p>
                                </div>
                            </SpotlightCard>
                        </div>
                    ))}
                </Rail>
            </Container>
        </section>
    );
}
