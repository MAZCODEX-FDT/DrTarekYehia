import { sectionComponents } from '../sections';
import type { Page } from '../types';

export default function PageView({ page, children }: { page: Page; children?: React.ReactNode }) {
    const sections = (page.sections ?? []).filter((s) => !s.hidden);
    return (
        <>
            {sections.map((s, i) => {
                const C = sectionComponents[s.type];
                return C ? <C key={`${s.type}-${i}`} data={s.data ?? {}} /> : null;
            })}
            {children}
        </>
    );
}
