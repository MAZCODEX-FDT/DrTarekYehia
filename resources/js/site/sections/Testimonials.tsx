import { Quote } from 'lucide-react';
import { useRef } from 'react';
import { Container, Eyebrow, Img, Rail, RevealHeading, useReveal } from '../components/primitives';
import { useSite } from '../context';

export default function Testimonials({ data }: { data: Record<string, any> }) {
    const { t, bundle } = useSite();
    const ref = useRef<HTMLElement>(null);
    useReveal(ref);
    const items = bundle.testimonials;
    if (!items.length) return null;
    return (
        <section ref={ref} className="bg-aqua sec relative overflow-hidden">
            <Container>
                <div className="max-w-2xl">
                    <Eyebrow>{t(data.eyebrow)}</Eyebrow>
                    <RevealHeading text={t(data.title)} className="text-ink t-h2 mt-4" />
                </div>
                <Rail className="mt-8 lg:mt-12" grid="md:grid-cols-2 lg:grid-cols-3">
                    {items.map((item, i) => (
                        <figure
                            key={i}
                            data-reveal
                            data-reveal-delay={i * 0.08}
                            className="group relative flex h-full flex-col overflow-hidden rounded-[1.5rem] bg-white p-3 shadow-[0_30px_60px_-45px_rgba(6,24,46,0.5)]"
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
                            <blockquote className="flex-1 p-4 sm:p-6">
                                <Quote className="text-teal size-5" />
                                <p className="font-display text-ink mt-3 text-lg leading-snug sm:text-xl">{t(item.quote)}</p>
                            </blockquote>
                            <figcaption className="text-ink/50 px-4 pb-4 text-xs font-semibold sm:px-6 sm:pb-6 sm:text-sm">
                                — {t(item.author)}
                            </figcaption>
                        </figure>
                    ))}
                </Rail>
            </Container>
        </section>
    );
}
