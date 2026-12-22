import { CalendarCheck } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useSite, type BookingApi, type BookingDay } from '../context';
import { areas, type UIKey } from '../i18n';

interface Props {
    days: BookingDay[];
    book: BookingApi['book'];
    reload: () => void;
    inputClass: string;
}

/** Noon keeps the calendar day the same in every visitor's time zone. */
const toDate = (day: string) => new Date(`${day}T12:00:00`);

/** "09:00 AM - 09:30 AM" -> "9:00 AM", or "9:00 ص" in Arabic. */
function startTime(slot: string, locale: 'en' | 'ar') {
    const [time, half] = slot.split('-')[0].trim().split(' ');
    const label = locale === 'ar' ? (half === 'AM' ? 'ص' : 'م') : half;
    return `${time.replace(/^0/, '')} ${label}`;
}

export default function BookingForm({ days, book, reload, inputClass }: Props) {
    const { u, locale } = useSite();
    const [form, setForm] = useState({ name: '', phone: '', email: '', gender: '', subject: '', message: '' });
    const [pickedDate, setPickedDate] = useState('');
    const [slot, setSlot] = useState('');
    const [state, setState] = useState<'idle' | 'sending' | 'booked' | 'requested'>('idle');
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [notice, setNotice] = useState<UIKey | null>(null);

    // The confirmation is much shorter than the form, so bring it into view.
    const doneRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        if (state === 'booked' || state === 'requested') doneRef.current?.scrollIntoView({ block: 'center' });
    }, [state]);

    // Until the visitor picks a day, or if their day fills up, show the soonest one.
    const day = days.find((d) => d.date === pickedDate) ?? days[0];
    const lang = locale === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB';
    const format = (date: string, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(lang, options).format(toDate(date));

    const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
        setForm((f) => ({ ...f, [k]: e.target.value }));

    const onSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!day || !slot) {
            setNotice('bookPickTime');
            return;
        }
        setState('sending');
        setErrors({});
        setNotice(null);
        setPickedDate(day.date);
        try {
            setState(await book({ ...form, locale, date: day.date, slot }));
        } catch (err: any) {
            const found: Record<string, string> = err?.errors ?? {};
            setState('idle');
            if (found.slot) {
                setSlot('');
                setNotice('bookGone');
                reload();
            } else if (Object.keys(found).length === 0) {
                setNotice('bookFailed');
            }
            setErrors({ ...found, ...(found.phone === 'invalid_phone' && { phone: u('bookBadPhone') }) });
        }
    };

    if (state === 'booked') {
        return (
            <div ref={doneRef} className="bg-grad-deep mt-8 rounded-[2rem] p-8 text-white" role="status">
                <CalendarCheck className="size-8" />
                <p className="font-display mt-4 text-2xl">{u('booked')}</p>
                <p className="t-lead mt-2">
                    {format(pickedDate, { weekday: 'long', day: 'numeric', month: 'long' })}
                    {locale === 'ar' ? '، ' : ', '}
                    <bdi>{startTime(slot, locale)}</bdi>
                </p>
                <p className="mt-4 text-white/80">{u('bookedText')}</p>
            </div>
        );
    }
    if (state === 'requested') {
        return (
            <div ref={doneRef} className="bg-grad-deep t-lead mt-8 rounded-[2rem] p-8 text-white" role="status">
                {u('sent')}
            </div>
        );
    }

    const choice = (active: boolean) =>
        `rounded-2xl font-semibold transition focus-visible:ring-2 focus-visible:ring-brand/40 outline-none ${
            active ? 'bg-grad-deep text-white' : 'bg-mist text-ink hover:bg-skyish'
        }`;
    const legend = 'text-ink/60 mb-3 text-sm font-semibold';
    const problem = (key: string) => errors[key] && <span className="mt-1 block text-sm text-red-600">{errors[key]}</span>;

    return (
        <form onSubmit={onSubmit} className="mt-8 space-y-8">
            <fieldset className="min-w-0">
                <legend className={legend}>{u('bookDay')}</legend>
                <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pt-1 pb-2">
                    {days.map((d) => (
                        <button
                            key={d.date}
                            type="button"
                            aria-pressed={d.date === day?.date}
                            onClick={() => {
                                setPickedDate(d.date);
                                setSlot('');
                            }}
                            className={`${choice(d.date === day?.date)} flex min-w-[4.75rem] shrink-0 flex-col items-center px-3 py-3`}
                        >
                            <span className="text-xs opacity-75">{format(d.date, { weekday: 'short' })}</span>
                            <span className="text-xl leading-tight">{format(d.date, { day: 'numeric' })}</span>
                            <span className="text-xs opacity-75">{format(d.date, { month: 'short' })}</span>
                        </button>
                    ))}
                </div>
            </fieldset>

            <fieldset className="min-w-0">
                <legend className={legend}>{u('bookTime')}</legend>
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                    {day?.slots.map((s) => (
                        <button
                            key={s}
                            type="button"
                            aria-pressed={s === slot}
                            onClick={() => {
                                setSlot(s);
                                setNotice(null);
                            }}
                            className={`${choice(s === slot)} px-2 py-3 text-sm`}
                        >
                            <bdi>{startTime(s, locale)}</bdi>
                        </button>
                    ))}
                </div>
            </fieldset>

            <fieldset className="grid min-w-0 gap-4 sm:grid-cols-2">
                <legend className={legend}>{u('bookDetails')}</legend>
                <label>
                    <span className="sr-only">{u('name')}</span>
                    <input
                        required
                        maxLength={120}
                        value={form.name}
                        onChange={set('name')}
                        placeholder={u('name')}
                        className={inputClass}
                        autoComplete="name"
                    />
                    {problem('name')}
                </label>
                <label>
                    <span className="sr-only">{u('phone')}</span>
                    <input
                        required
                        type="tel"
                        maxLength={30}
                        value={form.phone}
                        onChange={set('phone')}
                        placeholder={u('phone')}
                        className={inputClass}
                        autoComplete="tel"
                        dir="ltr"
                    />
                    {problem('phone')}
                </label>
                <label>
                    <span className="sr-only">{u('gender')}</span>
                    <select required value={form.gender} onChange={set('gender')} className={inputClass}>
                        <option value="">{u('gender')}…</option>
                        <option value="male">{u('male')}</option>
                        <option value="female">{u('female')}</option>
                    </select>
                    {problem('gender')}
                </label>
                <label>
                    <span className="sr-only">{u('email')}</span>
                    <input
                        type="email"
                        maxLength={120}
                        value={form.email}
                        onChange={set('email')}
                        placeholder={u('email')}
                        className={inputClass}
                        autoComplete="email"
                    />
                    {problem('email')}
                </label>
                <label className="sm:col-span-2">
                    <span className="sr-only">{u('subject')}</span>
                    <select value={form.subject} onChange={set('subject')} className={inputClass}>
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
                    <textarea
                        rows={3}
                        maxLength={800}
                        value={form.message}
                        onChange={set('message')}
                        placeholder={u('message')}
                        className={inputClass}
                    />
                    {problem('message')}
                </label>
            </fieldset>

            {notice && (
                <p role="alert" className="text-sm font-semibold text-red-600">
                    {u(notice)}
                </p>
            )}
            <button
                disabled={state === 'sending'}
                className="bg-grad-deep rounded-full px-8 py-4 font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
            >
                {state === 'sending' ? u('bookSending') : u('bookConfirm')}
            </button>
        </form>
    );
}
