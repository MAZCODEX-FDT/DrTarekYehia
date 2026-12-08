import { useRef } from 'react';
import { gsap, prefersReducedMotion, useGSAP } from '../components/gsap';
import { Container, Eyebrow, Img, RevealHeading, useReveal } from '../components/primitives';
import { useSite } from '../context';

export default function ImageText({ data }: { data: Record<string, any> }) {
    const { t } = useSite();
    const ref = useRef<HTMLElement>(null);
    useReveal(ref);
    useGSAP(
        () => {
            if (prefersReducedMotion()) return;
            gsap.fromTo('.it-img', { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: ref.current, scrub: true } });
        },
        { scope: ref },
    );
    const paragraphs = t(data.text).split(/\n+/).filter(Boolean);
    return (
        <section ref={ref} className="bg-white py-28 lg:py-36">
            <Container className={`grid items-center gap-14 lg:grid-cols-2 ${data.reverse ? 'lg:[&>*:first-child]:order-2' : ''}`}>
                <div className="relative">
                    <div className="drop-br bg-mist absolute -start-6 -bottom-6 size-2/3" />
                    <div className="drop bg-mist relative aspect-[4/5] overflow-hidden">
                        <Img src={data.image} alt="" className="it-img size-full scale-[1.18] object-cover" />
                    </div>
                </div>
                <div>
                    <Eyebrow>{t(data.eyebrow)}</Eyebrow>
                    <RevealHeading text={t(data.title)} className="text-ink mt-5 text-[clamp(2.4rem,4.4vw,4rem)]" />
                    <div className="prose-site text-ink/65 mt-8 text-lg">
                        {paragraphs.map((p, i) => (
                            <p key={i} data-reveal data-reveal-y="20">
                                {p}
                            </p>
                        ))}
                    </div>
                </div>
            </Container>
        </section>
    );
}
