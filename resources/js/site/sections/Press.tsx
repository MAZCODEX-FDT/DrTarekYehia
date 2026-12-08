import TiltedCard from '@/components/reactbits/TiltedCard';
import { useRef } from 'react';
import { Container, Eyebrow, Rail, RevealHeading, useReveal } from '../components/primitives';
import { useSite } from '../context';

export default function Press({ data }: { data: Record<string, any> }) {
    const { t, asset } = useSite();
    const ref = useRef<HTMLElement>(null);
    useReveal(ref);
    const items: any[] = data.items ?? [];
    return (
        <section ref={ref} className="bg-mist sec">
            <Container>
                <Eyebrow>{t(data.eyebrow)}</Eyebrow>
                <RevealHeading text={t(data.title)} className="text-ink t-h2 mt-4 max-w-3xl" />
                <Rail className="mt-8 lg:mt-12" grid="md:grid-cols-2 lg:grid-cols-4" item="w-[70%] sm:w-[45%]">
                    {items.map((item, i) => (
                        <figure key={i} data-reveal data-reveal-delay={i * 0.08}>
                            <TiltedCard
                                imageSrc={asset(item.image)}
                                altText={t(item.title)}
                                containerHeight="320px"
                                imageHeight="320px"
                                containerWidth="100%"
                                imageWidth="100%"
                                rotateAmplitude={10}
                                scaleOnHover={1.04}
                                radius={22}
                                glare={0.25}
                                showTooltip={false}
                            />
                            <figcaption className="mt-4">
                                <span className="text-brand text-xs font-bold tracking-[0.2em] uppercase rtl:tracking-normal">{item.outlet}</span>
                                <p className="text-ink mt-1.5 text-[0.95rem] leading-snug font-semibold">{t(item.title)}</p>
                            </figcaption>
                        </figure>
                    ))}
                </Rail>
            </Container>
        </section>
    );
}
