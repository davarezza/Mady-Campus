import { Heart, X } from 'lucide-react';
import { useRef, useState } from 'react';

const SWIPE_THRESHOLD = 100;

export default function CandidateCard({ t, candidate, onSwipe, disabled }) {
    const startX = useRef(null);
    const [offset, setOffset] = useState(0);

    const release = () => {
        if (startX.current === null) return;
        startX.current = null;
        setOffset(0);

        if (Math.abs(offset) >= SWIPE_THRESHOLD) onSwipe(offset > 0 ? 'like' : 'pass');
    };

    return (
        <div>
            <article
                onPointerDown={(event) => {
                    if (disabled) return;
                    startX.current = event.clientX;
                    event.currentTarget.setPointerCapture(event.pointerId);
                }}
                onPointerMove={(event) => startX.current !== null && setOffset(event.clientX - startX.current)}
                onPointerUp={release}
                onPointerCancel={() => {
                    startX.current = null;
                    setOffset(0);
                }}
                style={{ transform: `translateX(${offset}px) rotate(${offset / 25}deg)` }}
                className="touch-pan-y overflow-hidden rounded-3xl border-2 border-ink bg-white text-[#1c2520] shadow-pop select-none"
            >
                <div className="grid h-52 place-items-center border-b-2 border-ink bg-butter">
                    <img src={candidate.avatar ?? ''} alt="" draggable="false" className="size-40 object-contain" />
                </div>

                <div className="space-y-3 p-4">
                    <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                            <h2 className="font-display text-3xl break-words uppercase">{candidate.name}</h2>
                            <p className="text-sm font-bold text-sky">@{candidate.username}</p>
                            <p className="text-sm">{candidate.major} · Sem {candidate.semester}</p>
                            <p className="mt-1 text-sm font-bold">
                                {candidate.campus}
                                {candidate.isOtherCampus && <span className="ml-2 rounded-full border border-ink bg-lavender px-2 py-0.5 text-[10px] uppercase">{t.otherCampus}</span>}
                            </p>
                        </div>
                        <p className="grid size-16 shrink-0 place-items-center rounded-full border-2 border-sun text-lg font-bold">{candidate.score}%</p>
                    </div>

                    <p className="text-sm font-bold">{candidate.topic}</p>
                    {candidate.distance !== null && <p className="text-sm">{t.walk(candidate.distance)}</p>}

                    <ul className="flex flex-wrap gap-1.5">
                        {[...candidate.learningStyles, ...candidate.skills].map((tag) => <li key={tag} className="rounded-full border border-ink px-2.5 py-0.5 text-xs">{tag}</li>)}
                    </ul>

                    <dl className="space-y-1.5">
                        {Object.entries(candidate.breakdown).map(([key, value]) => (
                            <div key={key} className="grid grid-cols-[7.5rem_1fr_2.5rem] items-center gap-2 text-xs">
                                <dt>{t.filterNames[key]}</dt>
                                <dd className="h-2 overflow-hidden rounded-full bg-gray-200"><div className="h-full bg-mint" style={{ width: `${value}%` }} /></dd>
                                <dd className="text-right font-bold">{value}%</dd>
                            </div>
                        ))}
                    </dl>
                </div>
            </article>

            <div className="mt-5 flex justify-center gap-6">
                <button type="button" disabled={disabled} onClick={() => onSwipe('pass')} aria-label={t.pass} className="grid size-14 place-items-center rounded-full border-2 border-ink bg-white text-[#1c2520] shadow-pop disabled:opacity-50">
                    <X aria-hidden="true" />
                </button>
                <button type="button" disabled={disabled} onClick={() => onSwipe('like')} aria-label={t.like} className="grid size-14 place-items-center rounded-full border-2 border-ink bg-sun text-[#1c2520] shadow-pop disabled:opacity-50">
                    <Heart aria-hidden="true" />
                </button>
            </div>
            <p className="mt-3 text-center text-xs text-muted">{t.swipeHint}</p>
        </div>
    );
}
