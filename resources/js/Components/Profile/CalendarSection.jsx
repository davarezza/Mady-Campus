import { CalendarDays } from 'lucide-react';
import Card from './Card';

export default function CalendarSection({ t, connected }) {
    return (
        <Card>
            <div className="flex items-start gap-3">
                <CalendarDays aria-hidden="true" className="mt-2 size-5 shrink-0" />
                <div>
                    <h2 className="font-bold uppercase">{t.calendar}</h2>
                    <p className="text-xs text-muted">{t.calendarNote}</p>
                </div>
            </div>

            {connected ? (
                <p className="mt-3 text-sm font-bold">✓ {t.connected}</p>
            ) : (
                <>
                    {/* belum aktif: integrasi OAuth Google belum dibuat */}
                    <button type="button" disabled className="mt-3 rounded-full border-2 border-ink bg-sun px-4 py-2.5 text-sm font-bold text-[#1c2520] shadow-pop disabled:opacity-60">
                        {t.connect}
                    </button>
                    <p className="mt-2 text-xs text-muted">{t.soon}</p>
                </>
            )}
        </Card>
    );
}
