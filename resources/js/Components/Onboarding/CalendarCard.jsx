import { CalendarDays } from 'lucide-react';
import { useState } from 'react';

export default function CalendarCard({ t }) {
    const [isHidden, setIsHidden] = useState(false);
    const [showNotice, setShowNotice] = useState(false);

    if (isHidden) {
        return null;
    }

    return (
        <section className="rounded-2xl border-2 border-ink bg-[#e6e6df] p-4 text-[#1c2520]">
            <div className="flex gap-3">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl border-2 border-ink bg-lavender">
                    <CalendarDays aria-hidden="true" className="size-6" />
                </span>
                <div>
                    <h2 className="text-sm font-bold">{t.calendar}</h2>
                    <p className="mt-1 text-xs">{t.calendarNote}</p>
                </div>
            </div>

            <div className="mt-3 flex items-center justify-end gap-3 border-t border-ink/20 pt-3">
                {/* TODO: sambungkan ke Google OAuth dengan scope calendar.freebusy */}
                <button type="button" onClick={() => setShowNotice(true)} className="rounded-full border-2 border-ink bg-sun px-4 py-2 text-xs font-bold">
                    {t.connect}
                </button>
                <button type="button" onClick={() => setIsHidden(true)} className="py-2 text-xs font-bold underline">
                    {t.later}
                </button>
            </div>
            {showNotice && <p role="status" className="mt-2 text-right text-xs">{t.calendarSoon}</p>}
        </section>
    );
}
