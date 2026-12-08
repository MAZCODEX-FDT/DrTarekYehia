import { cn } from '@/lib/utils';
import { Plus } from 'lucide-react';
import { useRef, useState } from 'react';
import { Container, Eyebrow, RevealHeading, useReveal } from '../components/primitives';
import { useSite } from '../context';

export default function Faq({ data }: { data: Record<string, any> }) {
    const { t, bundle } = useSite();
    const [open, setOpen] = useState<number | null>(0);
    const ref = useRef<HTMLElement>(null);
    useReveal(ref);
    const items = bundle.faqs;
    if (!items.length) return null;
    return (
        <section ref={ref} className="bg-white py-28 lg:py-36">
            <Container className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
                <div>
                    <Eyebrow>{t(data.eyebrow)}</Eyebrow>
                    <RevealHeading text={t(data.title)} className="text-ink mt-5 text-[clamp(2.4rem,4.4vw,4rem)]" />
                </div>
                <div className="divide-ink/10 border-ink/10 divide-y border-y">
                    {items.map((f, i) => {
                        const isOpen = open === i;
                        return (
                            <div key={i} data-reveal data-reveal-y="20">
                                <button
                                    onClick={() => setOpen(isOpen ? null : i)}
                                    className="flex w-full items-center justify-between gap-6 py-6 text-start"
                                    aria-expanded={isOpen}
                                >
                                    <span className="text-ink text-lg font-bold sm:text-xl">{t(f.question)}</span>
                                    <span
                                        className={cn(
                                            'grid size-10 shrink-0 place-items-center rounded-full transition-all duration-500',
                                            isOpen ? 'bg-grad-deep rotate-45 text-white' : 'bg-mist text-ink',
                                        )}
                                    >
                                        <Plus className="size-4" />
                                    </span>
                                </button>
                                <div
                                    className={cn(
                                        'grid transition-[grid-template-rows] duration-500 ease-out',
                                        isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
                                    )}
                                >
                                    <div className="overflow-hidden">
                                        <p className="text-ink/60 max-w-2xl pb-6 text-lg leading-relaxed">{t(f.answer)}</p>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </Container>
        </section>
    );
}
