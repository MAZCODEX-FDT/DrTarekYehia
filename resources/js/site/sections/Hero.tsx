import { MessageCircle } from 'lucide-react';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { introDelay } from '../components/Extras';
import { gsap, prefersReducedMotion, splitWords, useGSAP } from '../components/gsap';
import { Button, Container, Img, Rich } from '../components/primitives';
import { useSite } from '../context';

const Aurora = lazy(() => import('@/components/reactbits/Aurora'));

export default function Hero({ data }: { data: Record<string, any> }) {
    const { t, u, bundle } = useSite();
    const site = bundle.settings.site ?? {};
    const ref = useRef<HTMLElement>(null);
    const [showAurora, setShowAurora] = useState(false);

    useEffect(() => {
        setShowAurora(window.innerWidth >= 768 && !prefersReducedMotion());
    }, []);

    useGSAP(
        () => {
            if (prefersReducedMotion()) return;
            const split = splitWords('.hero-title');
            const tl = gsap.timeline({ delay: introDelay(), defaults: { ease: 'expo.out' } });
            tl.from('.hero-eyebrow', { y: 20, opacity: 0, duration: 0.8 })
                .from(split.words, { yPercent: 110, duration: 1.3, stagger: 0.07 }, '-=0.5')
                .from('.hero-sub', { y: 24, opacity: 0, duration: 1 }, '-=0.9')
                .from('.hero-cta', { y: 24, opacity: 0, duration: 1, stagger: 0.1 }, '-=0.8')
                .from('.hero-shape', { scale: 0.6, opacity: 0, rotate: -12, duration: 1.6, stagger: 0.08 }, 0.2)
                .from('.hero-photo', { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.6, ease: 'expo.inOut' }, 0.3)
                .from('.hero-badge', { y: 30, opacity: 0, stagger: 0.12, duration: 1 }, '-=0.6');

            gsap.utils.toArray<HTMLElement>('.hero-float').forEach((el, i) => {
                gsap.to(el, { y: i % 2 ? 14 : -14, x: i % 2 ? -6 : 6, duration: 3 + i * 0.6, ease: 'sine.inOut', yoyo: true, repeat: -1 });
            });

            gsap.to('.hero-visual', {
                yPercent: 12,
                ease: 'none',
                scrollTrigger: { trigger: ref.current, start: 'top top', end: 'bottom top', scrub: true },
            });
            gsap.to('.hero-copy', {
                yPercent: -10,
                opacity: 0.2,
                ease: 'none',
                scrollTrigger: { trigger: ref.current, start: 'center center', end: 'bottom top', scrub: true },
            });
            return () => split.revert();
        },
        { scope: ref },
    );

    const badges: any[] = data.badges ?? [];

    return (
        <section
            ref={ref}
            className="relative isolate overflow-hidden pt-24 pb-14 sm:pt-32 lg:flex lg:min-h-[100svh] lg:items-center lg:pt-28 lg:pb-20"
        >
            <div className="absolute inset-0 -z-20 bg-[radial-gradient(120%_80%_at_80%_0%,#cdebf7_0%,#e6f5fb_45%,#f3f9fc_100%)]" />
            {showAurora && (
                <div className="absolute inset-x-0 top-0 -z-10 h-[75%] opacity-30 [mask-image:linear-gradient(to_bottom,black_40%,transparent)]">
                    <Suspense fallback={null}>
                        <Aurora colorStops={['#0097a9', '#004c97', '#003a75']} amplitude={0.9} blend={0.6} speed={0.6} lightMode />
                    </Suspense>
                </div>
            )}

            <Container className="grid items-center gap-10 lg:grid-cols-[1.08fr_0.92fr]">
                <div className="hero-copy relative z-10">
                    <p className="hero-eyebrow glass text-ink/70 inline-flex rounded-full px-3 py-1.5 text-[0.62rem] font-bold tracking-[0.16em] uppercase sm:px-4 sm:py-2 sm:text-[0.7rem] rtl:text-sm rtl:tracking-normal">
                        {t(data.eyebrow)}
                    </p>
                    <h1 className="hero-title font-display text-ink t-hero mt-5">
                        <Rich text={t(data.title)} />
                    </h1>
                    <p className="hero-sub text-ink/65 t-lead mt-4 max-w-xl leading-relaxed">{t(data.subtitle)}</p>
                    <div className="mt-7 flex flex-wrap items-center gap-2.5">
                        <div className="hero-cta">
                            <Button to={data.primary_url || '/contact'}>{t(data.primary_label)}</Button>
                        </div>
                        {site.whatsapp && (
                            <div className="hero-cta">
                                <Button to={`https://wa.me/${site.whatsapp}`} variant="ghost" icon={<MessageCircle className="size-4" />}>
                                    {t(data.secondary_label) || u('whatsapp')}
                                </Button>
                            </div>
                        )}
                    </div>
                </div>

                <div className="hero-visual relative mx-auto w-full max-w-[290px] sm:max-w-[400px] lg:max-w-[500px]">
                    {!data.cutout && (
                        <div className="hero-shape hero-float bg-grad-deep absolute -end-4 -top-4 size-full rotate-3 rounded-[2.5rem] opacity-90" />
                    )}
                    <div className="hero-shape hero-float bg-brand absolute -start-4 top-10 size-9 rounded-full sm:size-14" />
                    <div className="hero-shape hero-float bg-coral absolute end-16 -bottom-4 size-6 rounded-full sm:size-9" />
                    <div className="hero-shape bg-fog/80 absolute -start-8 bottom-10 size-20 rounded-full sm:size-32" />
                    {data.cutout ? (
                        <div className="hero-photo relative aspect-[4/5]">
                            <div className="bg-grad-deep absolute inset-x-0 top-[13%] bottom-0 overflow-hidden rounded-[2.5rem] shadow-[0_60px_120px_-50px_rgba(0,58,117,0.65)]">
                                <div className="absolute start-1/2 top-[8%] aspect-square w-[95%] -translate-x-1/2 rounded-full border border-white/15 rtl:translate-x-1/2" />
                                <div className="absolute start-1/2 top-[20%] aspect-square w-[75%] -translate-x-1/2 rounded-full bg-white/10 rtl:translate-x-1/2" />
                            </div>
                            <div className="absolute inset-0 overflow-hidden rounded-b-[2.5rem]">
                                <Img src={data.image} alt={t(site.name)} className="size-full object-contain object-bottom" />
                            </div>
                        </div>
                    ) : (
                        <div className="hero-photo bg-fog shadow-[0_60px_120px_-50px_rgba(0, 58, 117,0.65)] relative aspect-[4/5] overflow-hidden rounded-[2.5rem]">
                            <Img src={data.image} alt={t(site.name)} className="size-full scale-110 object-cover object-[50%_30%]" />
                            <div className="from-ink/35 absolute inset-0 bg-gradient-to-t via-transparent to-transparent" />
                        </div>
                    )}
                    {badges.map((b, i) => (
                        <div
                            key={i}
                            className={[
                                'hero-badge hero-float glass text-ink shadow-[0_20px_40px_-20px_rgba(7, 30, 61,0.4)] absolute flex items-center gap-2 rounded-full py-1.5 ps-1.5 pe-3 text-[0.68rem] font-semibold whitespace-nowrap sm:gap-2.5 sm:py-2 sm:ps-2 sm:pe-4 sm:text-sm',
                                [
                                    data.cutout ? '-start-6 top-[60%] sm:-start-12' : '-start-6 top-[16%] sm:-start-10',
                                    data.cutout ? '-end-6 top-[75%] sm:-end-10' : '-end-6 top-[52%] sm:-end-10',
                                    'start-4 -bottom-4',
                                ][i % 3],
                            ].join(' ')}
                        >
                            <span className="drop bg-grad grid size-5 place-items-center text-[0.55rem] font-bold text-white sm:size-7 sm:text-[0.65rem]">
                                {i + 1}
                            </span>
                            {t(b.label)}
                        </div>
                    ))}
                </div>
            </Container>

            <div className="text-ink/40 absolute start-1/2 bottom-6 hidden -translate-x-1/2 flex-col items-center gap-2 text-[0.65rem] font-bold tracking-[0.3em] uppercase md:flex rtl:translate-x-1/2">
                {u('scroll')}
                <span className="bg-ink/15 relative h-10 w-px overflow-hidden">
                    <span className="bg-grad absolute inset-x-0 top-0 h-1/2 animate-[scrollcue_1.8s_ease-in-out_infinite]" />
                </span>
            </div>
            <style>{`@keyframes scrollcue{0%{transform:translateY(-100%)}100%{transform:translateY(200%)}}`}</style>
        </section>
    );
}
