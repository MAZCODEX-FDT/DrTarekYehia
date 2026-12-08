import { useRef } from 'react';
import { Container, Eyebrow, Img, Rail, RevealHeading, useReveal } from '../components/primitives';
import { useSite } from '../context';

export default function Certificates({ data }: { data: Record<string, any> }) {
    const { t, asset } = useSite();
    const ref = useRef<HTMLElement>(null);
    useReveal(ref);
    const images: any[] = data.images ?? [];
    return (
        <section ref={ref} className="bg-navy-grad sec text-white">
            <Container>
                <Eyebrow light>{t(data.eyebrow)}</Eyebrow>
                <RevealHeading text={t(data.title)} className="t-h2 mt-4" />
                <Rail className="mt-8 lg:mt-12" grid="md:grid-cols-3" item="w-[72%] sm:w-[45%]">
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
                </Rail>
            </Container>
        </section>
    );
}
