import LogoLoop from '@/components/reactbits/LogoLoop';
import { useSite } from '../context';

export default function Marquee({ data }: { data: Record<string, any> }) {
    const { t, dir } = useSite();
    const logos = (data.items ?? []).map((item: any) => ({
        node: (
            <span className="text-ink/55 flex items-center gap-6 text-lg font-semibold whitespace-nowrap sm:text-xl">
                {t(item.label)}
                <span className="drop bg-grad inline-block size-2.5" />
            </span>
        ),
        title: t(item.label),
    }));
    if (!logos.length) return null;
    return (
        <section className="border-ink/8 border-y bg-white/60 py-7">
            <LogoLoop
                logos={logos}
                speed={45}
                direction={dir === 'rtl' ? 'right' : 'left'}
                logoHeight={28}
                gap={48}
                pauseOnHover
                fadeOut
                fadeOutColor="#f6f8fa"
            />
        </section>
    );
}
