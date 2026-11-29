import { useForm } from '@inertiajs/react';
import { ArrowRight, Star } from 'lucide-react';
import { useState } from 'react';
import FieldError from '../UI/FieldError';

export default function FeedbackRow({ t }) {
    const [open, setOpen] = useState(false);
    const [sent, setSent] = useState(false);
    const { data, setData, post, processing, errors, reset } = useForm({ rating: 0, comment: '' });

    const submit = (event) => {
        event.preventDefault();
        post('/feedback', {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                setSent(true);
                setOpen(false);
            },
        });
    };

    return (
        <li className="border-b border-dashed border-content/25 py-3.5">
            <button type="button" onClick={() => { setOpen(!open); setSent(false); }} aria-expanded={open} className="flex w-full items-center gap-3 text-left">
                <img src="/img/avatar/peach.svg" alt="" className="size-8 object-contain" />
                <span className="flex-1 text-sm font-bold">{t.feedback}</span>
                <ArrowRight aria-hidden="true" className={`size-5 transition-transform ${open ? 'rotate-90' : ''}`} />
            </button>

            {sent && <p role="status" className="mt-2 pl-11 text-xs font-bold">{t.thanks}</p>}

            {open && (
                <form onSubmit={submit} className="mt-3 space-y-3 rounded-2xl border-2 border-ink p-3">
                    <fieldset>
                        <legend className="mb-1 text-xs font-bold">{t.rating}</legend>
                        <div className="flex gap-1">
                            {[1, 2, 3, 4, 5].map((value) => (
                                <button key={value} type="button" onClick={() => setData('rating', value)} aria-label={t.stars(value)} aria-pressed={data.rating === value} className="p-1.5">
                                    <Star aria-hidden="true" className={`size-7 ${value <= data.rating ? 'fill-sun' : ''}`} />
                                </button>
                            ))}
                        </div>
                        <FieldError message={errors.rating} />
                    </fieldset>

                    <textarea aria-label={t.comment} placeholder={t.comment} value={data.comment} onChange={(event) => setData('comment', event.target.value)} maxLength={1000} rows={3} className="w-full rounded-xl border-2 border-ink bg-white p-3 text-sm text-[#1c2520]" />
                    <FieldError message={errors.comment} />

                    <button type="submit" disabled={processing || data.rating === 0} className="h-11 w-full rounded-full border-2 border-ink bg-sun text-sm font-bold text-[#1c2520] disabled:opacity-50">
                        {processing ? t.sending : t.send}
                    </button>
                </form>
            )}
        </li>
    );
}
