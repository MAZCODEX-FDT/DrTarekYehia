import { useRef } from 'react';
import { introDelay } from '../components/Extras';
import { gsap, prefersReducedMotion, SplitText, useGSAP } from '../components/gsap';
import { Container, Eyebrow, Img, Rich } from '../components/primitives';
import { useSite } from '../context';

export default function PageHero({ data, children }: { data: Record<string, any>; children?: React.ReactNode }) {
    const { t } = useSite();
    const ref = useRef<HTMLElement>(null);
    useGSAP(
        () => {
            if (prefersReducedMotion()) return;
            const split = SplitText.create('.ph-title', { type: 'words', mask: 'words' });
            gsap.timeline({ delay: introDelay(), defaults: { ease: 'expo.out' } })
                .from(split.words, { yPercent: 120, duration: 1.2, stagger: 0.06 })
                .from('.ph-fade', { y: 20, opacity: 0, duration: 0.9, stagger: 0.1 }, '-=0.8')
                .from('.ph-img', { clipPath: 'inset(100% 0 0 0)', duration: 1.4, ease: 'expo.inOut' }, 0.1);
            gsap.to('.ph-blob', {
                yPercent: 30,
                rotate: 25,
                ease: 'none',
                scrollTrigger: { trigger: ref.current, start: 'top top', end: 'bottom top', scrub: true },
            });
            return () => split.revert();
        },
        { scope: ref },
    );
    const hasImage = !!data.image;
    return (
        <section
            ref={ref}
            className="relative overflow-hidden bg-[radial-gradient(120%_90%_at_85%_0%,#dff3f2_0%,#ebeff2_50%,#f6f8fa_100%)] pt-28 pb-12 sm:pt-36 lg:pt-44 lg:pb-20"
        >
            <div className="ph-blob drop bg-grad absolute -end-16 top-24 size-72 opacity-25 blur-2xl" />
            <Container className={hasImage ? 'grid items-center gap-12 lg:grid-cols-[1.2fr_0.8fr]' : ''}>
                <div>
                    <div className="ph-fade">
                        <Eyebrow>{t(data.eyebrow)}</Eyebrow>
                    </div>
                    <h1 className="ph-title font-display text-ink t-h1 mt-4 max-w-5xl">
                        <Rich text={t(data.title)} />
                    </h1>
                    {t(data.subtitle) && <p className="ph-fade text-ink/60 t-lead mt-6 max-w-2xl leading-relaxed">{t(data.subtitle)}</p>}
                    {children && <div className="ph-fade mt-10">{children}</div>}
                </div>
                {hasImage && (
                    <div className="relative mx-auto w-full max-w-md">
                        <div className="drop bg-grad-deep absolute -end-4 -top-4 size-full opacity-80" />
                        <div className="ph-img drop relative aspect-[4/5] overflow-hidden">
                            <Img src={data.image} alt="" className="size-full object-cover" />
                        </div>
                    </div>
                )}
            </Container>
        </section>
    );
}
