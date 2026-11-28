import { Head, Link, router, usePage, usePoll } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import CandidateCard from '../../Components/Match/CandidateCard';
import { useGeolocation } from '../../hooks/useGeolocation';
import { useHeartbeat } from '../../hooks/useHeartbeat';
import { useText } from '../../hooks/useText';
import { sendJson } from '../../lib/api';
import { matchText } from '../../lang/match';
import AppLayout from '../../Layouts/AppLayout';

const POLL_MS = 10_000;
const LOCATION_MS = 30_000;

export default function Deck({ matchRequest, candidates, matchedRoom }) {
    const { t } = useText(matchText);
    const { errors } = usePage().props;
    const [isSending, setIsSending] = useState(false);
    const [dismissedRoomId, setDismissedRoomId] = useState(null);
    const isSearching = matchRequest.status === 'searching';
    const sharesLocation = isSearching && matchRequest.usesDistance;
    const { position } = useGeolocation(sharesLocation);
    const current = candidates[0];
    const showMatch = matchedRoom && matchedRoom.id !== dismissedRoomId;

    // kandidat baru dan match dari pihak lain muncul otomatis
    const { start, stop } = usePoll(POLL_MS, { only: ['matchRequest', 'candidates', 'matchedRoom'] }, { autoStart: false });

    useEffect(() => {
        if (!isSearching) return undefined;
        start();
        return stop;
    }, [isSearching]);

    // perbarui lokasi selama pencarian aktif, lalu muat kandidat setelah lokasi pertama tersimpan
    const sendLocation = () => {
        sendJson(`/match/${matchRequest.id}/location`, 'PATCH', position)
            .then(() => !matchRequest.hasLocation && router.reload({ only: ['matchRequest', 'candidates'] }))
            .catch(() => {});
    };
    useHeartbeat(sendLocation, LOCATION_MS, sharesLocation && Boolean(position));

    const swipe = (direction) => {
        if (isSending) return;

        router.post(`/match/${matchRequest.id}/swipes`, { user_id: current.userId, direction }, {
            preserveScroll: true,
            onStart: () => setIsSending(true),
            onFinish: () => setIsSending(false),
        });
    };

    return (
        <div>
            <Head title={t.title} />

            <div className="flex items-center justify-between gap-2">
                <h1 className="font-display text-4xl uppercase">{t.title}</h1>
                {isSearching && (
                    <div className="flex gap-2">
                        <Link href={`/match/setup?mode=${matchRequest.mode}`} className="rounded-full border-2 border-ink px-3 py-1.5 text-xs font-bold">{t.editSetup}</Link>
                        <Link href={`/match/${matchRequest.id}`} method="delete" as="button" className="rounded-full border-2 border-ink px-3 py-1.5 text-xs font-bold">{t.stop}</Link>
                    </div>
                )}
            </div>

            <p className="mt-2 mb-4 text-sm text-muted">
                {t.roles[matchRequest.role]} · {matchRequest.topic} · {t.reachNames[matchRequest.campus_scope]} · {new Date(matchRequest.starts_at).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
            </p>

            {errors.swipe && <p role="alert" className="mb-3 text-sm font-bold text-red-700 dark:text-red-300">{errors.swipe}</p>}

            {showMatch && (
                <section role="status" className="mb-5 rounded-3xl border-2 border-ink bg-mint p-5 text-center text-[#1c2520] shadow-pop">
                    <h2 className="font-display text-2xl">{t.matched}</h2>
                    <p className="mt-1 text-sm font-medium">{t.matchedText[matchedRoom.type]}</p>
                    <div className="mt-3 flex justify-center gap-3">
                        <Link href="/chat" className="rounded-full border-2 border-ink bg-sun px-4 py-2 text-sm font-bold">{t.openChat}</Link>
                        {isSearching && <button type="button" onClick={() => setDismissedRoomId(matchedRoom.id)} className="text-sm font-bold underline">{t.keepSwiping}</button>}
                    </div>
                </section>
            )}

            {isSearching && current && <CandidateCard key={current.userId} t={t} candidate={current} onSwipe={swipe} disabled={isSending} />}
            {isSearching && !current && <p role="status" className="rounded-3xl border-2 border-dashed border-ink p-8 text-center text-sm font-bold">{t.empty}</p>}

            {!isSearching && !showMatch && (
                <div className="rounded-3xl border-2 border-ink p-8 text-center">
                    <p className="font-bold">{t.ended}</p>
                    <Link href="/" className="mt-3 inline-block underline">{t.newSearch}</Link>
                </div>
            )}
        </div>
    );
}

Deck.layout = (page) => <AppLayout>{page}</AppLayout>;
