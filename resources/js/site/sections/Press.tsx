import TiltedCard from '@/components/reactbits/TiltedCard';
import { useRef } from 'react';
import { Container, Eyebrow, RevealHeading, useReveal } from '../components/primitives';
import { useSite } from '../context';

export default function Press({ data }: { data: Record<string, any> }) {
    const { t, asset } = useSite();
    const ref = useRef<HTMLElement>(null);
    useReveal(ref);
    const items: any[] = data.items ?? [];
    return (
        <section ref={ref} className="bg-mist py-28 lg:py-36">
            <Container>
                <Eyebrow>{t(data.eyebrow)}</Eyebrow>
                <RevealHeading text={t(data.title)} className="text-ink mt-5 max-w-3xl text-[clamp(2.4rem,5vw,4.6rem)]" />
                <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
                    {items.map((item, i) => (
                        <figure key={i} data-reveal data-reveal-delay={i * 0.08}>
                            <TiltedCard
                                imageSrc={asset(item.image)}
                                altText={t(item.title)}
                                containerHeight="380px"
                                imageHeight="380px"
                                containerWidth="100%"
                                imageWidth="100%"
                                rotateAmplitude={10}
                                scaleOnHover={1.04}
                                radius={28}
                                glare={0.25}
                                showTooltip={false}
                            />
                            <figcaption className="mt-5">
                                <span className="text-brand text-xs font-bold tracking-[0.2em] uppercase rtl:tracking-normal">{item.outlet}</span>
                                <p className="text-ink mt-2 text-lg leading-snug font-semibold">{t(item.title)}</p>
                            </figcaption>
                        </figure>
                    ))}
                </div>
            </Container>
        </section>
    );
}
