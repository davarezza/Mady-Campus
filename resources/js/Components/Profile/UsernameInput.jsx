import { useEffect, useState } from 'react';
import FieldError from '../UI/FieldError';
import FieldLabel from '../UI/FieldLabel';

/** Cek ketersediaan setelah pengguna berhenti mengetik. Keputusan akhir tetap di server saat disimpan. */
function useAvailability(username, original) {
    const [result, setResult] = useState({ username: null, status: null });

    useEffect(() => {
        if (username === original || username.length < 3) return;

        const controller = new AbortController();
        const timer = setTimeout(async () => {
            try {
                const response = await fetch(`/profile/username-check?username=${encodeURIComponent(username)}`, {
                    headers: { Accept: 'application/json' },
                    credentials: 'same-origin',
                    signal: controller.signal,
                });
                if (!response.ok) throw new Error();
                const { available } = await response.json();
                setResult({ username, status: available ? 'available' : 'taken' });
            } catch {
                if (!controller.signal.aborted) setResult({ username, status: 'unknown' });
            }
        }, 450);

        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [username, original]);

    if (username === original) return null;
    if (username.length < 3) return 'short';

    // hasil untuk ketikan sebelumnya tidak boleh ditampilkan
    return result.username === username ? result.status : 'checking';
}

export default function UsernameInput({ t, value, original, lockedUntil, locale, onChange, error }) {
    const status = useAvailability(value, original);
    const locked = Boolean(lockedUntil);
    const unlockDate = locked && new Date(lockedUntil).toLocaleDateString(locale === 'id' ? 'id-ID' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' });

    return (
        <div>
            <FieldLabel as="label" htmlFor="username" className="mb-2">{t.username}</FieldLabel>
            <div className="flex h-12 items-center gap-1 rounded-xl border-2 border-ink bg-white px-3.5 text-[#1c2520] focus-within:ring-4 focus-within:ring-sun/60 has-[input:read-only]:bg-disabled">
                <span aria-hidden="true" className="font-bold">@</span>
                <input
                    id="username"
                    value={value}
                    readOnly={locked}
                    onChange={(event) => onChange(event.target.value.toLowerCase().replace(/[^a-z0-9._]/g, ''))}
                    maxLength={30}
                    autoCapitalize="none"
                    autoComplete="off"
                    spellCheck={false}
                    aria-describedby="username-status"
                    className="min-w-0 flex-1 bg-transparent outline-none"
                />
            </div>
            <p id="username-status" role="status" className={`mt-1.5 text-xs ${status === 'available' ? 'font-bold text-green-800 dark:text-green-300' : status === 'taken' ? 'font-bold text-red-700 dark:text-red-300' : 'text-muted'}`}>
                {locked ? t.usernameLocked(unlockDate) : status ? t.availability[status] : t.usernameRule}
            </p>
            <FieldError message={error} />
        </div>
    );
}
