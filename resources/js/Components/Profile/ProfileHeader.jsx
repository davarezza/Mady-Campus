import { Pencil } from 'lucide-react';
import { useState } from 'react';

export default function ProfileHeader({ t, profile, matchCount }) {
    const [showEditNote, setShowEditNote] = useState(false);
    const summary = [profile.major, profile.semester && t.semester(profile.semester), profile.mbti].filter(Boolean).join(' · ');

    return (
        <>
            <div aria-hidden="true" className="h-28 border-b-2 border-ink bg-mint" />

            <div className="px-3">
                <img src={profile.avatar ?? ''} alt="" className="relative -mt-12 size-32 object-contain" />

                <h1 className="mt-2 font-display text-4xl wrap-break-word uppercase">{profile.name}</h1>
                <p className="text-sm font-bold break-all text-orange-700 dark:text-orange-300">@{profile.username}</p>
                <p className="mt-0.5 text-sm font-bold">{summary}</p>
                {profile.campus && <p className="text-xs text-muted">{profile.campus}</p>}

                <ul className="mt-2 flex flex-wrap gap-1.5">
                    {profile.learningStyles.map((style) => (
                        <li key={style.id} className="rounded-full border-2 border-ink bg-lavender px-2.5 py-0.5 text-[11px] font-bold text-[#1c2520]">{style.name}</li>
                    ))}
                </ul>

                <button type="button" onClick={() => setShowEditNote(true)} className="mt-3 inline-flex items-center gap-2 rounded-full border-2 border-ink bg-white px-4 py-2 text-sm font-bold text-[#1c2520]">
                    <Pencil aria-hidden="true" className="size-4" /> {t.edit}
                </button>
                {showEditNote && <p role="status" className="mt-2 text-xs text-muted">{t.editSoon}</p>}

                <div className="mt-4 rounded-2xl border-2 border-ink bg-white py-2 text-center text-[#1c2520]">
                    <p className="font-display text-2xl">{matchCount}</p>
                    <p className="text-[10px] font-bold tracking-wider uppercase">{t.matches}</p>
                </div>
            </div>
        </>
    );
}
