import { router } from '@inertiajs/react';
import { useState } from 'react';
import Switch from '../Components/UI/Switch';

/** MODE DEVELOPER (hanya uji coba). Sengaja satu file dan berbahasa Indonesia saja. */

const NOTCH_ID = 'dev-notch';

// mensimulasikan layar ber-notch; berlaku sampai halaman dimuat ulang
function setNotch(enabled) {
    document.getElementById(NOTCH_ID)?.remove();
    if (!enabled) return;

    const style = document.createElement('style');
    style.id = NOTCH_ID;
    style.textContent = `
        header { padding-top: calc(59px + 0.75rem) !important; }
        header::before { content: ''; position: absolute; top: 10px; left: 50%; width: 120px; height: 34px; transform: translateX(-50%); border-radius: 999px; background: #000; }
        header { position: relative; }
    `;
    document.head.appendChild(style);
}

const TIME_ACTIONS = [
    ['hour', '+1 jam'],
    ['four_hours', '+4 jam'],
    ['jump_2300', 'Lompat ke 23:00'],
    ['next_day', 'Hari berikutnya'],
    ['real', 'Waktu asli'],
];

const buttonClass = 'rounded-full border-2 border-ink bg-white px-3.5 py-2 text-xs font-bold text-[#1c2520] disabled:opacity-50';

export default function DevPanel({ devTools }) {
    const [notch, setNotchState] = useState(() => Boolean(document.getElementById(NOTCH_ID)));
    const [busy, setBusy] = useState(false);

    const options = { preserveScroll: true, onStart: () => setBusy(true), onFinish: () => setBusy(false) };

    const resetStreaks = () => {
        router.delete('/dev/streaks', options);
    };

    return (
        <section aria-label="Mode developer" className="space-y-3">
            <div className="flex items-center gap-3 border-b border-dashed border-content/25 pb-3">
                <span className="flex-1 text-sm font-bold">Developer · Simulasi notch (59px)</span>
                <Switch label="Simulasi notch" checked={notch} onChange={(value) => { setNotch(value); setNotchState(value); }} />
            </div>

            <div className="rounded-3xl border-2 border-dashed border-ink p-4">
                <h2 className="font-bold">Developer · Moderasi</h2>
                {/* penanda tempat: sistem penalti Warning Words belum dibuat */}
                <p className="text-xs text-muted">Belum aktif. Sistem penalti Warning Words belum dibuat.</p>
                <button type="button" disabled className={`mt-3 ${buttonClass}`}>Reset penalti moderasi</button>
            </div>

            <div className="rounded-3xl border-2 border-dashed border-ink p-4">
                <h2 className="font-bold">Developer · Simulasi waktu</h2>
                <p className="text-xs text-muted">Waktu streak: {devTools.now} WIB. Hanya memengaruhi streak di akun ini.</p>
                <div className="mt-3 flex flex-wrap gap-2">
                    {TIME_ACTIONS.map(([action, label]) => (
                        <button key={action} type="button" disabled={busy} onClick={() => router.post('/dev/time', { action }, options)} className={buttonClass}>{label}</button>
                    ))}
                    <button type="button" disabled={busy} onClick={() => router.post('/dev/checkin', {}, options)} className={buttonClass}>Tandai belajar hari ini</button>
                    <button type="button" disabled={busy} onClick={resetStreaks} className={buttonClass}>Reset streak tiruan</button>
                </div>
                <button type="button" disabled={busy} onClick={() => router.delete('/dev/username-lock', options)} className={`mt-2 ${buttonClass}`}>Buka kunci ganti username</button>
                <p className="mt-2 text-xs text-muted">Ganti hari saja tidak menambah streak. Tandai belajar di tiap hari yang mau dihitung.</p>
            </div>
        </section>
    );
}
