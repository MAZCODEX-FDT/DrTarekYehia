import { Head } from '@inertiajs/react';
import { ArrowRight, CalendarCheck, LayoutDashboard, type LucideIcon } from 'lucide-react';

type Locale = 'ar' | 'en';

const text = {
    en: {
        title: 'Staff login',
        heading: 'Where do you want to go?',
        intro: 'Choose a system, then sign in with its own email and password.',
        mazmed: { title: 'MazMed', text: 'Appointments, patients and clinic work.', action: 'Open MazMed' },
        website: { title: 'Website dashboard', text: 'Edit pages, news, articles, photos and read messages.', action: 'Open the dashboard' },
        back: 'Back to the website',
    },
    ar: {
        title: 'دخول فريق العيادة',
        heading: 'الدخول على إيه؟',
        intro: 'اختار السيستم، وبعدها ادخل بالإيميل والباسورد بتوعه.',
        mazmed: { title: 'سيستم MazMed', text: 'المواعيد والمرضى وشغل العيادة.', action: 'افتح MazMed' },
        website: { title: 'لوحة تحكم الموقع', text: 'تعديل الصفحات والأخبار والمقالات والصور، وقراءة الرسايل.', action: 'افتح لوحة التحكم' },
        back: 'ارجع للموقع',
    },
};

function Choice({ href, icon: Icon, title, text, action }: { href: string; icon: LucideIcon; title: string; text: string; action: string }) {
    return (
        <a
            href={href}
            className="group focus-visible:ring-brand flex flex-col rounded-[1.75rem] bg-white p-6 shadow-[0_30px_60px_-45px_rgba(7,30,61,0.6)] ring-1 ring-[#d6eaf5] transition hover:-translate-y-1 focus-visible:ring-2 focus-visible:outline-none sm:p-8"
        >
            <span className="bg-grad-deep grid size-14 place-items-center rounded-2xl text-white">
                <Icon className="size-6" />
            </span>
            <h2 className="font-display text-ink mt-6 text-xl">{title}</h2>
            <p className="text-ink/65 mt-2 flex-1 leading-relaxed">{text}</p>
            <span className="text-brand mt-6 inline-flex items-center gap-2 text-sm font-bold">
                {action}
                <ArrowRight className="size-4 transition group-hover:translate-x-1 rtl:-scale-x-100 rtl:group-hover:-translate-x-1" />
            </span>
        </a>
    );
}

/** Staff pick a system here; each one keeps its own sign-in. */
export default function Choose({ locale, mazmedUrl, signedIn }: { locale: Locale; mazmedUrl: string; signedIn: boolean }) {
    const c = text[locale];
    const other = locale === 'ar' ? 'en' : 'ar';

    return (
        <div dir={locale === 'ar' ? 'rtl' : 'ltr'} className="site flex min-h-svh flex-col bg-gradient-to-b from-[#d6eaf5] to-[#f3f9fc]">
            <Head title={c.title} />
            <header className="mx-auto flex w-full max-w-4xl items-center justify-between px-5 pt-6 text-sm font-semibold">
                <a href={`/${locale}`} className="text-ink/70 hover:text-ink py-2">
                    {c.back}
                </a>
                <a href={`/login?lang=${other}`} lang={other} className="text-ink ring-ink/15 rounded-full px-4 py-2 ring-1 hover:bg-white">
                    {other === 'ar' ? 'عربي' : 'English'}
                </a>
            </header>
            <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center px-5 py-10">
                <div className="text-center">
                    <img src="/images/brand/logo.png" alt="" className="mx-auto size-20 rounded-full bg-white object-contain p-0.5 shadow-sm" />
                    <h1 className="font-display text-ink mt-6 text-3xl sm:text-4xl">{c.heading}</h1>
                    <p className="text-ink/65 mt-3">{c.intro}</p>
                </div>
                <div className="mt-10 grid gap-4 sm:grid-cols-2 sm:gap-6">
                    <Choice href={mazmedUrl} icon={CalendarCheck} {...c.mazmed} />
                    <Choice href={signedIn ? '/admin' : '/login/website'} icon={LayoutDashboard} {...c.website} />
                </div>
            </main>
        </div>
    );
}
