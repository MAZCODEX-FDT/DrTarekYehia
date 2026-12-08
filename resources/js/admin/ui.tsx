import { usePage } from '@inertiajs/react';
import { CheckCircle2 } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
    return (
        <div className="flex flex-col gap-4 border-b pb-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
                <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
                {description && <p className="text-muted-foreground mt-1 max-w-2xl text-sm">{description}</p>}
            </div>
            {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
        </div>
    );
}

/** Shows the server's flash "success" message briefly. */
export function FlashToast() {
    const { props } = usePage<{ flash?: { success?: string } }>();
    const [msg, setMsg] = useState<string | null>(null);
    useEffect(() => {
        if (props.flash?.success) {
            setMsg(props.flash.success);
            const id = setTimeout(() => setMsg(null), 2600);
            return () => clearTimeout(id);
        }
    }, [props.flash]);
    if (!msg) return null;
    return (
        <div className="fixed right-6 bottom-6 z-[100] flex items-center gap-2 rounded-xl bg-[#093365] px-4 py-3 text-sm font-medium text-white shadow-2xl">
            <CheckCircle2 className="size-4 text-[#6dccc3]" /> {msg}
        </div>
    );
}

export const pick = (v: any, lang: 'en' | 'ar' = 'en') => (v == null ? '' : typeof v === 'string' ? v : v[lang] || v.en || v.ar || '');
