import { Quote } from 'lucide-react';
import { useRef } from 'react';
import { Container, Eyebrow, Img, RevealHeading, useReveal } from '../components/primitives';
import { useSite } from '../context';

export default function Testimonials({ data }: { data: Record<string, any> }) {
    const { t, bundle } = useSite();
    const ref = useRef<HTMLElement>(null);
    useReveal(ref);
    const items = bundle.testimonials;
    if (!items.length) return null;
    return (
        <section ref={ref} className="bg-mist relative overflow-hidden py-28 lg:py-36">
            <Container>
                <div className="max-w-2xl">
                    <Eyebrow>{t(data.eyebrow)}</Eyebrow>
                    <RevealHeading text={t(data.title)} className="text-ink mt-5 text-[clamp(2.4rem,5vw,4.6rem)]" />
                </div>
                <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {items.map((item, i) => (
                        <figure
                            key={i}
                            data-reveal
                            data-reveal-delay={i * 0.08}
                            className="group relative flex flex-col overflow-hidden rounded-[2rem] bg-white p-3 shadow-[0_30px_60px_-45px_rgba(6,24,46,0.5)]"
                        >
                            {item.image && (
                                <div className={`bg-mist overflow-hidden ${i % 2 ? 'drop-br' : 'drop'}`}>
                                    <Img
                                        src={item.image}
                                        alt=""
                                        className="aspect-[4/3] w-full object-cover transition-transform duration-[1.2s] group-hover:scale-105"
                                    />
                                </div>
                            )}
                            <blockquote className="flex-1 p-6">
                                <Quote className="text-teal size-7" />
                                <p className="font-display text-ink mt-4 text-2xl leading-snug">{t(item.quote)}</p>
                            </blockquote>
                            <figcaption className="text-ink/50 px-6 pb-6 text-sm font-semibold">— {t(item.author)}</figcaption>
                        </figure>
                    ))}
                </div>
            </Container>
        </section>
    );
}
