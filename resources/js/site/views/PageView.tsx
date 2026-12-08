import { sectionComponents } from '../sections';
import type { Page } from '../types';

export default function PageView({ page, children }: { page: Page; children?: React.ReactNode }) {
    const sections = (page.sections ?? []).filter((s) => !s.hidden);
    return (
        <>
            {sections.map((s, i) => {
                const C = sectionComponents[s.type];
                if (!C) return null;
                const bg = s.data?.bg;
                return bg ? (
                    <div key={`${s.type}-${i}`} className={`sbg-${bg}`}>
                        <C data={s.data ?? {}} />
                    </div>
                ) : (
                    <C key={`${s.type}-${i}`} data={s.data ?? {}} />
                );
            })}
            {children}
        </>
    );
}
