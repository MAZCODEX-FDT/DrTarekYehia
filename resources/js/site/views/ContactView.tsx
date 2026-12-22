import { Clock, MapPin, MessageCircle, Navigation, Phone } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import BookingForm from '../components/BookingForm';
import { Container, useReveal } from '../components/primitives';
import { useSite, type BookingDay } from '../context';
import { areas } from '../i18n';
import PageHero from '../sections/PageHero';

export default function ContactView() {
    const { bundle, t, u, locale, mode, submitContact, booking } = useSite();
    const site = bundle.settings.site ?? {};
    const hero = bundle.pages.contact?.sections?.find((s) => s.type === 'page_hero')?.data ?? {};
    const ref = useRef<HTMLDivElement>(null);
    useReveal(ref);
    const [form, setForm] = useState({ name: '', phone: '', email: '', subject: '', message: '' });
    const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
    const [errors, setErrors] = useState<Record<string, string>>({});

    // null while loading; an empty list means "use the request form".
    const [days, setDays] = useState<BookingDay[] | null>(booking ? null : []);
    const loadDays = useCallback(
        () =>
            booking
                ?.loadDays()
                .then(setDays)
                .catch(() => setDays([])),
        [booking],
    );
    useEffect(() => {
        loadDays();
    }, [loadDays]);
    // Once shown, the booking form stays, so its confirmation and errors are not swapped away.
    const [bookingShown, setBookingShown] = useState(false);
    if (!bookingShown && days?.length) setBookingShown(true);

    const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
        setForm((f) => ({ ...f, [k]: e.target.value }));

    const onSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setState('sending');
        setErrors({});
        try {
            await submitContact({ ...form, locale });
            setState('sent');
        } catch (err: any) {
            setErrors(err?.errors ?? {});
            setState('error');
        }
    };

    const mapSrc = `https://www.google.com/maps?q=${encodeURIComponent(site.map_query || t(site.address))}&output=embed`;
    const input =
        'w-full rounded-2xl bg-mist px-5 py-4 text-ink outline-none ring-brand/40 transition focus:bg-white focus:ring-2 placeholder:text-ink/35';

    return (
        <div ref={ref}>
            <PageHero data={hero} />
            <section className="bg-skyish pb-28">
                <Container className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
                    <div data-reveal className="min-w-0 rounded-[1.75rem] bg-white p-6 sm:p-10 lg:rounded-[2.5rem]">
                        <h2 className="font-display text-ink text-2xl sm:text-3xl">
                            {u(days === null || bookingShown ? 'bookTitle' : 'contactForm')}
                        </h2>
                        {days === null ? (
                            <p className="text-ink/60 mt-8" role="status">
                                {u('bookLoading')}
                            </p>
                        ) : bookingShown && booking ? (
                            <BookingForm days={days} book={booking.book} reload={loadDays} inputClass={input} />
                        ) : state === 'sent' ? (
                            <div className="bg-grad-deep t-lead mt-8 rounded-[2rem] p-8 text-white">{u('sent')}</div>
                        ) : mode === 'static' ? (
                            <div className="mt-8 space-y-4">
                                <p className="bg-mist text-ink/70 rounded-2xl p-5">{u('previewNotice')}</p>
                                <div className="flex flex-wrap gap-3">
                                    <a
                                        href={`tel:${site.phone}`}
                                        className="bg-grad-deep inline-flex items-center gap-2 rounded-full px-6 py-3 font-semibold text-white"
                                    >
                                        <Phone className="size-4" /> <span dir="ltr">{site.phone}</span>
                                    </a>
                                    <a
                                        href={`https://wa.me/${site.whatsapp}`}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="bg-ink inline-flex items-center gap-2 rounded-full px-6 py-3 font-semibold text-white"
                                    >
                                        <MessageCircle className="size-4" /> {u('whatsapp')}
                                    </a>
                                </div>
                            </div>
                        ) : (
                            <form onSubmit={onSubmit} className="mt-8 grid gap-4 sm:grid-cols-2">
                                <label className="sm:col-span-1">
                                    <span className="sr-only">{u('name')}</span>
                                    <input
                                        required
                                        value={form.name}
                                        onChange={set('name')}
                                        placeholder={u('name')}
                                        className={input}
                                        autoComplete="name"
                                    />
                                    {errors.name && <span className="mt-1 block text-sm text-red-600">{errors.name}</span>}
                                </label>
                                <label>
                                    <span className="sr-only">{u('phone')}</span>
                                    <input
                                        required
                                        type="tel"
                                        value={form.phone}
                                        onChange={set('phone')}
                                        placeholder={u('phone')}
                                        className={input}
                                        autoComplete="tel"
                                        dir="ltr"
                                    />
                                    {errors.phone && <span className="mt-1 block text-sm text-red-600">{errors.phone}</span>}
                                </label>
                                <label className="sm:col-span-2">
                                    <span className="sr-only">{u('email')}</span>
                                    <input
                                        type="email"
                                        value={form.email}
                                        onChange={set('email')}
                                        placeholder={u('email')}
                                        className={input}
                                        autoComplete="email"
                                    />
                                </label>
                                <label className="sm:col-span-2">
                                    <span className="sr-only">{u('subject')}</span>
                                    <select value={form.subject} onChange={set('subject')} className={input}>
                                        <option value="">{u('subject')}</option>
                                        {areas.map((a) => (
                                            <option key={a.key} value={a.en}>
                                                {a[locale]}
                                            </option>
                                        ))}
                                    </select>
                                </label>
                                <label className="sm:col-span-2">
                                    <span className="sr-only">{u('message')}</span>
                                    <textarea rows={4} value={form.message} onChange={set('message')} placeholder={u('message')} className={input} />
                                </label>
                                <button
                                    disabled={state === 'sending'}
                                    className="bg-grad-deep rounded-full px-8 py-4 font-semibold text-white transition hover:opacity-90 disabled:opacity-60 sm:col-span-2 sm:justify-self-start"
                                >
                                    {state === 'sending' ? u('sending') : u('send')}
                                </button>
                            </form>
                        )}
                    </div>
                    <div className="flex flex-col gap-6">
                        <div data-reveal className="bg-ink rounded-[1.75rem] p-8 text-white sm:p-10 lg:rounded-[2.5rem]">
                            <ul className="space-y-6">
                                <li className="flex gap-4">
                                    <MapPin className="text-teal size-5 shrink-0" />
                                    <span className="t-lead">{t(site.address)}</span>
                                </li>
                                <li className="flex gap-4">
                                    <Phone className="text-teal size-5 shrink-0" />
                                    <a href={`tel:${site.phone}`} dir="ltr" className="t-lead">
                                        {site.phone}
                                    </a>
                                </li>
                                <li className="flex gap-4">
                                    <Clock className="text-teal size-5 shrink-0" />
                                    <div className="w-full space-y-2">
                                        {(site.hours ?? []).map((h: any, i: number) => (
                                            <div key={i} className="flex justify-between gap-4">
                                                <span>{t(h.days)}</span>
                                                <span className="text-white/60">{t(h.time)}</span>
                                            </div>
                                        ))}
                                    </div>
                                </li>
                            </ul>
                            <a
                                href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(site.map_query || '')}`}
                                target="_blank"
                                rel="noreferrer"
                                className="hover:text-ink mt-8 inline-flex items-center gap-2 rounded-full bg-white/10 px-5 py-3 text-sm font-semibold transition hover:bg-white"
                            >
                                <Navigation className="size-4" /> {u('directions')}
                            </a>
                        </div>
                        <div data-reveal className="bg-mist min-h-[300px] flex-1 overflow-hidden rounded-[1.75rem] lg:rounded-[2.5rem]">
                            <iframe
                                title="map"
                                src={mapSrc}
                                className="size-full min-h-[300px] border-0 grayscale-[0.3]"
                                loading="lazy"
                                referrerPolicy="no-referrer-when-downgrade"
                            />
                        </div>
                    </div>
                </Container>
            </section>
        </div>
    );
}
