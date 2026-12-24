import { cn } from '@/lib/utils';
import { ArrowUpRight } from 'lucide-react';
import { Fragment, useEffect } from 'react';
import { Container, Eyebrow, RevealHeading } from '../components/primitives';
import { useSite } from '../context';
import type { Publication } from '../types';

/** The doctor's name as journals print it ("Farrag TY" or "Farrag T"). */
const DOCTOR = /(Farrag TY?\b)/;

function Authors({ names }: { names: string }) {
    return (
        <>
            {names.split(DOCTOR).map((part, i) =>
                DOCTOR.test(part) ? (
                    <strong key={i} className="text-ink font-semibold">
                        {part}
                    </strong>
                ) : (
                    <Fragment key={i}>{part}</Fragment>
                ),
            )}
        </>
    );
}

/**
 * The doctor's papers in medical journals, newest first and grouped by year.
 * PostsView already animates every [data-reveal] inside it; animating them here too would leave them invisible.
 */
export default function Research() {
    const { bundle, u, route } = useSite();
    const wanted = route.query.get('paper');

    // Opened from the site search or the dashboard: bring that paper into view.
    useEffect(() => {
        if (!wanted) return;
        const id = window.setTimeout(() => document.getElementById(`paper-${wanted}`)?.scrollIntoView({ block: 'center' }), 400);
        return () => window.clearTimeout(id);
    }, [wanted]);

    if (bundle.publications.length === 0) return null;

    const years: { year: string; papers: Publication[] }[] = [];
    for (const paper of bundle.publications) {
        const year = paper.year ?? '';
        const last = years[years.length - 1];
        if (last?.year === year) last.papers.push(paper);
        else years.push({ year, papers: [paper] });
    }

    return (
        <section id="research" className="bg-aqua py-20 lg:py-28">
            <Container>
                <Eyebrow>{u('research')}</Eyebrow>
                <RevealHeading text={u('researchTitle')} className="text-ink t-h2 mt-4 max-w-3xl" />
                <p className="text-ink/60 t-lead mt-4 max-w-2xl">{u('researchIntro')}</p>
                <div className="mt-10 space-y-10 lg:mt-14">
                    {years.map(({ year, papers }) => (
                        <div key={year} data-reveal data-reveal-y="24" className="grid gap-4 lg:grid-cols-[9rem_1fr] lg:gap-8">
                            <h3 className="font-display text-brand t-h3 lg:pt-5">{year}</h3>
                            <ul className="divide-ink/8 divide-y overflow-hidden rounded-[1.5rem] bg-white">
                                {papers.map((paper) => (
                                    <Paper key={paper.id} paper={paper} highlighted={wanted === String(paper.id)} />
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            </Container>
        </section>
    );
}

/** Journals publish in English, so a paper always reads left to right, on the Arabic site too. */
function Paper({ paper, highlighted }: { paper: Publication; highlighted: boolean }) {
    const body = (
        <>
            <span className="min-w-0 flex-1">
                <span className="text-ink group-hover:text-brand block leading-snug font-semibold transition-colors sm:text-lg">{paper.title}</span>
                {paper.authors && (
                    <span className="text-ink/60 mt-2 block text-sm leading-relaxed">
                        <Authors names={paper.authors} />
                    </span>
                )}
                <span className="text-ink/60 mt-1 block text-sm leading-relaxed">
                    {paper.journal && <span className="text-brand font-semibold">{paper.journal}</span>}
                    {paper.journal && paper.citation && ' · '}
                    {paper.citation}
                </span>
            </span>
            {paper.url && <ArrowUpRight className="text-ink/40 group-hover:text-brand mt-1 size-5 shrink-0 transition" />}
        </>
    );
    const row = cn('flex gap-5 p-5 text-left sm:p-7', highlighted && 'bg-mist');

    return (
        <li id={`paper-${paper.id}`} dir="ltr" lang="en">
            {paper.url ? (
                <a href={paper.url} target="_blank" rel="noreferrer" className={cn('group hover:bg-mist/60 transition-colors', row)}>
                    {body}
                </a>
            ) : (
                <div className={row}>{body}</div>
            )}
        </li>
    );
}
