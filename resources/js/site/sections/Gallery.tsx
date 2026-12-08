import { MapPin } from 'lucide-react';
import { useRef } from 'react';
import { gsap, prefersReducedMotion, useGSAP } from '../components/gsap';
import { Container, Eyebrow, Img, RevealHeading, useReveal } from '../components/primitives';
import { useSite } from '../context';

/** Parallax image collage. */
export default function Gallery({ data }: { data: Record<string, any> }) {
    const { t, bundle } = useSite();
    const ref = useRef<HTMLElement>(null);
    useReveal(ref);
    useGSAP(
        () => {
            if (prefersReducedMotion()) return;
            gsap.utils.toArray<HTMLElement>('.gl-col').forEach((col, i) => {
                gsap.fromTo(
                    col,
                    { yPercent: i % 2 ? 8 : -4 },
                    { yPercent: i % 2 ? -10 : 6, ease: 'none', scrollTrigger: { trigger: ref.current, scrub: true } },
                );
            });
        },
        { scope: ref },
    );
    const images: any[] = data.images ?? [];
    const cols = [images.filter((_, i) => i % 2 === 0), images.filter((_, i) => i % 2 === 1)];
    const isClinic = images.some((im) => String(im.src).includes('/clinic/'));
    const site = bundle.settings.site ?? {};

    return (
        <section ref={ref} className="overflow-hidden bg-white py-28 lg:py-36">
            <Container className="grid gap-14 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
                <div>
                    <Eyebrow>{t(data.eyebrow)}</Eyebrow>
                    <RevealHeading text={t(data.title)} className="text-ink mt-5 text-[clamp(2.4rem,4.6vw,4.2rem)]" />
                    {t(data.text) && (
                        <p data-reveal className="text-ink/60 mt-6 max-w-md text-lg leading-relaxed">
                            {t(data.text)}
                        </p>
                    )}
                    {isClinic && (
                        <p data-reveal className="bg-mist text-ink mt-8 inline-flex items-center gap-3 rounded-full px-5 py-3 text-sm font-semibold">
                            <MapPin className="text-brand size-4" /> {t(site.address)}
                        </p>
                    )}
                </div>
                <div className="grid grid-cols-2 gap-4 sm:gap-6">
                    {cols.map((col, ci) => (
                        <div key={ci} className={`gl-col flex flex-col gap-4 sm:gap-6 ${ci === 1 ? 'pt-16' : ''}`}>
                            {col.map((im, i) => (
                                <figure key={i} className={`overflow-hidden ${(ci + i) % 2 ? 'drop-br' : 'rounded-[2rem]'} bg-mist`}>
                                    <Img
                                        src={im.src}
                                        alt={t(im.caption)}
                                        className="aspect-[4/5] w-full object-cover transition-transform duration-[1.4s] hover:scale-105"
                                    />
                                </figure>
                            ))}
                        </div>
                    ))}
                </div>
            </Container>
        </section>
    );
}
