import { router } from '@inertiajs/react';
import { ArrowRight, Check, Info } from 'lucide-react';
import { useState } from 'react';

const MODES = [
    { key: 'duo', title: 'DUO', avatars: ['strawberry', 'lemon'] },
    { key: 'squad', title: 'SQUAD', avatars: ['lemon', 'apple', 'watermelon'] },
];

export default function ModePicker({ t }) {
    const [mode, setMode] = useState('duo');

    return (
        <section className="rounded-3xl border-2 border-ink p-4">
            <div className="flex gap-3">
                <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full border-2 border-ink bg-sun text-sm font-bold text-[#1c2520]">01</span>
                <div>
                    <h2 className="font-display text-2xl leading-tight uppercase">
                        {t.chooseMode.map((line) => <span key={line} className="block">{line}</span>)}
                    </h2>
                    <p className="mt-1 text-sm text-muted">{t.chooseHint}</p>
                </div>
            </div>

            <div className="mt-4 space-y-3">
                {MODES.map((option) => (
                    <button key={option.key} type="button" onClick={() => setMode(option.key)} aria-pressed={mode === option.key} className="relative flex w-full items-start gap-3 rounded-2xl border-2 border-ink bg-white p-3 text-left text-[#1c2520] shadow-[3px_3px_0_0_#1c2520] aria-pressed:bg-sun">
                        <span aria-hidden="true" className="flex h-14 w-20 shrink-0 items-center justify-center rounded-xl border-2 border-ink bg-white">
                            {option.avatars.map((code) => <img key={code} src={`/img/avatar/${code}.svg`} alt="" className="-mx-2 size-9 object-contain" />)}
                        </span>
                        <span className="min-w-0 pr-8">
                            <span className="block font-display text-3xl leading-none">{option.title}</span>
                            <span className="mt-2 inline-block rounded-full border-2 border-ink bg-white px-2 text-[10px] font-bold uppercase">{t[option.key].badge}</span>
                            <span className="mt-1.5 block text-sm font-medium">{t[option.key].text}</span>
                        </span>
                        {mode === option.key && (
                            <span className="absolute top-3 right-3 grid size-7 place-items-center rounded-full border-2 border-ink bg-white">
                                <Check aria-hidden="true" className="size-4" />
                            </span>
                        )}
                    </button>
                ))}
            </div>

            <p className="mt-3 flex gap-2 text-xs font-bold text-muted">
                <Info aria-hidden="true" className="size-4 shrink-0" />
                {t.modeNote}
            </p>

            <button type="button" onClick={() => router.get('/match/setup', { mode })} className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-full border-2 border-ink bg-sun font-bold text-[#1c2520] shadow-pop">
                {t.start}
                <ArrowRight aria-hidden="true" className="size-5" />
            </button>
        </section>
    );
}
