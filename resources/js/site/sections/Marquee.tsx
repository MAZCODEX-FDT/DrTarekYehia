import LogoLoop from '@/components/reactbits/LogoLoop';
import { useSite } from '../context';

export default function Marquee({ data }: { data: Record<string, any> }) {
    const { t, dir } = useSite();
    const logos = (data.items ?? []).map((item: any) => ({
        node: (
            <span className="flex items-center gap-6 text-[0.95rem] font-semibold whitespace-nowrap text-white/90 sm:text-lg">
                {t(item.label)}
                <span className="drop inline-block size-2.5 bg-white/70" />
            </span>
        ),
        title: t(item.label),
    }));
    if (!logos.length) return null;
    return (
        <section className="bg-grad-deep py-4 sm:py-5">
            <LogoLoop logos={logos} speed={45} direction={dir === 'rtl' ? 'right' : 'left'} logoHeight={28} gap={48} pauseOnHover />
        </section>
    );
}
