import { useRef } from 'react';
import { gsap, prefersReducedMotion, useGSAP } from '../components/gsap';
import { Container, Eyebrow, useReveal } from '../components/primitives';
import { useSite } from '../context';

/** Count-up figures that tick when they scroll into view. */
export default function Stats({ data }: { data: Record<string, any> }) {
    const { t } = useSite();
    const ref = useRef<HTMLElement>(null);
    const items: any[] = data.items ?? [];
    useReveal(ref);
    useGSAP(
        () => {
            gsap.utils.toArray<HTMLElement>('.st-num').forEach((el) => {
                const end = Number(el.dataset.value ?? 0);
                if (prefersReducedMotion()) return void (el.textContent = String(end));
                const o = { v: 0 };
                gsap.to(o, {
                    v: end,
                    duration: 1.8,
                    ease: 'power3.out',
                    onUpdate: () => (el.textContent = String(Math.round(o.v))),
                    scrollTrigger: { trigger: el, start: 'top 90%', once: true },
                });
            });
            if (!prefersReducedMotion()) {
                gsap.from('.st-line', {
                    scaleX: 0,
                    duration: 1.2,
                    ease: 'expo.out',
                    stagger: 0.1,
                    scrollTrigger: { trigger: ref.current, start: 'top 80%' },
                });
            }
        },
        { scope: ref },
    );
    if (!items.length) return null;
    return (
        <section ref={ref} className="bg-navy-grad grain relative overflow-hidden py-12 text-white sm:py-16">
            <Container>
                {t(data.eyebrow) && (
                    <Eyebrow light className="mb-6 sm:mb-8">
                        {t(data.eyebrow)}
                    </Eyebrow>
                )}
                <div className="grid grid-cols-2 gap-x-4 gap-y-7 md:grid-cols-4 md:gap-6">
                    {items.map((item, i) => (
                        <div key={i} data-reveal data-reveal-delay={i * 0.08}>
                            <p
                                className="font-display flex items-baseline bg-[linear-gradient(135deg,#9ee6f0,#71c5e8)] bg-clip-text text-[2.6rem] leading-none text-transparent sm:text-6xl"
                                dir="ltr"
                            >
                                {item.prefix}
                                <span className="st-num tabular-nums" data-value={item.value}>
                                    0
                                </span>
                                {item.suffix}
                            </p>
                            <span className="st-line bg-coral mt-3 block h-[2px] w-10 origin-left rtl:origin-right" />
                            <p className="mt-3 text-[0.8rem] leading-snug font-medium text-white/65 sm:text-sm">{t(item.label)}</p>
                        </div>
                    ))}
                </div>
            </Container>
        </section>
    );
}
