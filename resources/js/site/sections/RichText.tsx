import { useRef } from 'react';
import { Container, Eyebrow, RevealHeading, useReveal } from '../components/primitives';
import { useSite } from '../context';

export default function RichText({ data }: { data: Record<string, any> }) {
    const { t } = useSite();
    const ref = useRef<HTMLElement>(null);
    useReveal(ref);
    const paragraphs = t(data.text).split(/\n+/).filter(Boolean);
    return (
        <section ref={ref} className="bg-white py-24">
            <Container className="max-w-3xl">
                <Eyebrow>{t(data.eyebrow)}</Eyebrow>
                {t(data.title) && <RevealHeading text={t(data.title)} className="text-ink t-h2 mt-4" />}
                <div className="prose-site text-ink/70 t-lead mt-8">
                    {paragraphs.map((p, i) => (
                        <p key={i} data-reveal data-reveal-y="16">
                            {p}
                        </p>
                    ))}
                </div>
            </Container>
        </section>
    );
}
