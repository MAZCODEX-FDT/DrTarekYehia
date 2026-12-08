import { cn } from '@/lib/utils';
import { useRef } from 'react';
import { introDelay } from '../components/Extras';
import { gsap, prefersReducedMotion, SplitText, useGSAP } from '../components/gsap';
import { Container, Eyebrow, Img, Rich } from '../components/primitives';
import { useSite } from '../context';

/**
 * Inner-page header. With an image: light layout with a rounded photo.
 * Without one: a deep navy band with animated rings, and an optional `aside` on the right.
 */
export default function PageHero({ data, children, aside }: { data: Record<string, any>; children?: React.ReactNode; aside?: React.ReactNode }) {
    const { t } = useSite();
    const ref = useRef<HTMLElement>(null);
    const hasImage = !!data.image;
    const dark = !hasImage;

    useGSAP(
        () => {
            if (prefersReducedMotion()) return;
            const split = SplitText.create('.ph-title', { type: 'words', mask: 'words' });
            gsap.timeline({ delay: introDelay(), defaults: { ease: 'expo.out' } })
                .from(split.words, { yPercent: 120, duration: 1.2, stagger: 0.06 })
                .from('.ph-fade', { y: 20, opacity: 0, duration: 0.9, stagger: 0.1 }, '-=0.8')
                .from('.ph-img', { clipPath: 'inset(100% 0 0 0)', duration: 1.4, ease: 'expo.inOut' }, 0.1)
                .from('.ph-ring', { scale: 0.6, opacity: 0, duration: 1.6, stagger: 0.12 }, 0.1);
            gsap.to('.ph-rings', {
                rotate: 18,
                ease: 'none',
                scrollTrigger: { trigger: ref.current, start: 'top top', end: 'bottom top', scrub: true },
            });
            gsap.to('.ph-ring', { rotate: '+=8', yoyo: true, repeat: -1, duration: 6, ease: 'sine.inOut', stagger: 0.8 });
            return () => split.revert();
        },
        { scope: ref },
    );

    return (
        <section
            ref={ref}
            className={cn(
                'relative isolate overflow-hidden pt-28 pb-12 sm:pt-36 lg:pt-40 lg:pb-20',
                dark ? 'bg-navy-grad grain text-white' : 'bg-[radial-gradient(120%_90%_at_85%_0%,#cdebf7_0%,#e6f5fb_45%,#f3f9fc_100%)]',
            )}
        >
            {dark && (
                <div className="ph-rings pointer-events-none absolute -end-40 -top-24 -z-10 size-[34rem] opacity-70 sm:-end-24 lg:-end-10 lg:size-[44rem]">
                    {[0, 1, 2, 3].map((i) => (
                        <div
                            key={i}
                            className="ph-ring absolute rounded-full border border-white/10"
                            style={{
                                inset: `${i * 11}%`,
                                background: i === 3 ? 'linear-gradient(135deg,rgba(0, 151, 169,.25),rgba(0, 76, 151,.35))' : undefined,
                            }}
                        />
                    ))}
                </div>
            )}
            <Container className={hasImage || aside ? 'grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14' : ''}>
                <div>
                    <div className="ph-fade">
                        <Eyebrow light={dark}>{t(data.eyebrow)}</Eyebrow>
                    </div>
                    <h1 className={cn('ph-title font-display t-h1 mt-4 max-w-4xl', dark ? 'text-white' : 'text-ink')}>
                        <Rich text={t(data.title)} />
                    </h1>
                    {t(data.subtitle) && (
                        <p className={cn('ph-fade t-lead mt-5 max-w-2xl', dark ? 'text-white/65' : 'text-ink/60')}>{t(data.subtitle)}</p>
                    )}
                    {children && <div className="ph-fade mt-8">{children}</div>}
                </div>
                {aside && <div className="ph-fade">{aside}</div>}
                {hasImage && !aside && (
                    <div className="relative mx-auto w-full max-w-[300px] sm:max-w-sm lg:max-w-md">
                        <div className="bg-grad-deep absolute -end-3 -top-3 size-full rotate-3 rounded-[2rem] opacity-80" />
                        <div className="ph-img relative aspect-[4/5] overflow-hidden rounded-[2rem]">
                            <Img src={data.image} alt="" className="size-full object-cover" />
                        </div>
                    </div>
                )}
            </Container>
        </section>
    );
}
