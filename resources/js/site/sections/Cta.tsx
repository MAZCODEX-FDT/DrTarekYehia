import { MessageCircle, Phone } from 'lucide-react';
import { useRef } from 'react';
import { gsap, prefersReducedMotion, useGSAP } from '../components/gsap';
import { Button, Container, Rich } from '../components/primitives';
import { useSite } from '../context';

export default function Cta({ data }: { data: Record<string, any> }) {
    const { t, u, bundle } = useSite();
    const site = bundle.settings.site ?? {};
    const ref = useRef<HTMLElement>(null);
    useGSAP(
        () => {
            if (prefersReducedMotion()) return;
            gsap.from('.cta-card', {
                scale: 0.92,
                borderRadius: '6rem',
                ease: 'none',
                scrollTrigger: { trigger: ref.current, start: 'top bottom', end: 'top 30%', scrub: true },
            });
            gsap.to('.cta-blob', { rotate: 40, scale: 1.2, ease: 'none', scrollTrigger: { trigger: ref.current, scrub: true } });
        },
        { scope: ref },
    );
    return (
        <section ref={ref} className="bg-white px-3 pb-3 sm:px-5 sm:pb-5">
            <div className="cta-card bg-grad-deep relative overflow-hidden rounded-[2.5rem] py-24 text-white sm:py-32">
                <div className="cta-blob drop absolute -end-20 -top-24 size-[26rem] bg-white/15" />
                <div className="cta-blob drop-br bg-navy/25 absolute -start-16 -bottom-32 size-[22rem]" />
                <Container className="relative text-center">
                    <h2 className="font-display mx-auto max-w-4xl text-[clamp(2.6rem,6.4vw,6rem)] leading-[1] rtl:leading-[1.3]">
                        <Rich text={t(data.title)} />
                    </h2>
                    <p className="mx-auto mt-6 max-w-xl text-lg text-white/85">{t(data.text)}</p>
                    <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
                        <Button to={data.button_url || '/contact'} variant="light">
                            {t(data.button_label)}
                        </Button>
                        {site.phone && (
                            <Button to={`tel:${site.phone}`} variant="outline-light" icon={<Phone className="size-4" />}>
                                <span dir="ltr">{site.phone}</span>
                            </Button>
                        )}
                        {site.whatsapp && (
                            <Button to={`https://wa.me/${site.whatsapp}`} variant="outline-light" icon={<MessageCircle className="size-4" />}>
                                {u('whatsapp')}
                            </Button>
                        )}
                    </div>
                </Container>
            </div>
        </section>
    );
}
