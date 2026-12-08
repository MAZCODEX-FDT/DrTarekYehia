import { useRef } from 'react';
import { Container, Eyebrow, Img, RevealHeading, useReveal } from '../components/primitives';
import { useSite } from '../context';

export default function Certificates({ data }: { data: Record<string, any> }) {
    const { t, asset } = useSite();
    const ref = useRef<HTMLElement>(null);
    useReveal(ref);
    const images: any[] = data.images ?? [];
    return (
        <section ref={ref} className="bg-ink py-28 text-white lg:py-36">
            <Container>
                <Eyebrow light>{t(data.eyebrow)}</Eyebrow>
                <RevealHeading text={t(data.title)} className="mt-5 text-[clamp(2.4rem,4.6vw,4.2rem)]" />
                <div className="mt-14 grid gap-6 md:grid-cols-3">
                    {images.map((im, i) => (
                        <a
                            key={i}
                            href={asset(im.src)}
                            target="_blank"
                            rel="noreferrer"
                            data-reveal
                            data-reveal-delay={i * 0.1}
                            className="group block"
                        >
                            <div className="grid aspect-[4/5] place-items-center overflow-hidden rounded-[2rem] bg-white/5 p-6 ring-1 ring-white/10 transition group-hover:bg-white/10">
                                <Img
                                    src={im.src}
                                    alt={t(im.caption)}
                                    className="max-h-full max-w-full rounded-lg object-contain shadow-2xl transition-transform duration-700 group-hover:scale-[1.03]"
                                />
                            </div>
                            <p className="mt-4 text-sm font-semibold text-white/70">{t(im.caption)}</p>
                        </a>
                    ))}
                </div>
            </Container>
        </section>
    );
}
