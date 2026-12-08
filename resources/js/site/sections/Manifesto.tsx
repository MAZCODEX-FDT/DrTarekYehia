import { useRef } from 'react';
import { gsap, prefersReducedMotion, SplitText, useGSAP } from '../components/gsap';
import { Container, Eyebrow } from '../components/primitives';
import { useSite } from '../context';

/** Large statement that "inks in" word by word as you scroll. */
export default function Manifesto({ data }: { data: Record<string, any> }) {
    const { t } = useSite();
    const ref = useRef<HTMLElement>(null);
    useGSAP(
        () => {
            if (prefersReducedMotion()) return;
            const split = SplitText.create('.mf-text', { type: 'words' });
            gsap.fromTo(
                split.words,
                { opacity: 0.12, filter: 'blur(4px)' },
                {
                    opacity: 1,
                    filter: 'blur(0px)',
                    stagger: 0.05,
                    ease: 'none',
                    scrollTrigger: { trigger: '.mf-text', start: 'top 80%', end: 'bottom 45%', scrub: true },
                },
            );
            gsap.to('.mf-drop', { rotate: 30, yPercent: -30, ease: 'none', scrollTrigger: { trigger: ref.current, scrub: true } });
            return () => split.revert();
        },
        { scope: ref },
    );
    return (
        <section ref={ref} className="relative overflow-hidden py-32 lg:py-44">
            <div className="mf-drop drop bg-grad absolute -end-24 top-16 size-64 opacity-20 blur-2xl" />
            <Container className="max-w-[1100px]">
                <Eyebrow>{t(data.eyebrow)}</Eyebrow>
                <p className="mf-text font-display text-ink mt-8 text-[clamp(2rem,4.6vw,4.4rem)] leading-[1.12] rtl:leading-[1.5]">{t(data.text)}</p>
                {t(data.signature) && (
                    <p className="text-ink/60 mt-10 flex items-center gap-4 text-sm font-bold tracking-wide">
                        <span className="bg-grad h-px w-14" />
                        {t(data.signature)}
                    </p>
                )}
            </Container>
        </section>
    );
}
