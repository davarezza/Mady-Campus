import { router, usePage } from '@inertiajs/react';
import { Moon } from 'lucide-react';
import { useState } from 'react';
import { usePreference } from '../../hooks/usePreference';
import Switch from '../UI/Switch';
import FeedbackRow from './FeedbackRow';
import SettingRow from './SettingRow';

const TOGGLES = [
    { key: 'share_location', icon: 'watermelon' },
    { key: 'share_calendar', icon: 'strawberry' },
    { key: 'streak_reminders', icon: 'pineapple' },
    { key: 'friend_nudges', icon: 'peach' },
];

export default function SettingsList({ t, locale, setLocale, settings, calendarConnected }) {
    const [theme, setTheme] = usePreference('mady.theme', 'light');
    const [saving, setSaving] = useState(null);
    const [failed, setFailed] = useState(false);
    const { errors } = usePage().props;

    const save = (key, value) => {
        setFailed(false);
        router.patch('/profile/settings', { key, value }, {
            preserveScroll: true,
            onStart: () => setSaving(key),
            onError: () => setFailed(true),
            onFinish: () => setSaving(null),
        });
    };

    return (
        <section>
            <ul>
                <FeedbackRow t={t} />

                <SettingRow icon="lemon" label={t.language}>
                    <div className="flex rounded-full border-2 border-ink bg-white px-1 text-xs text-[#1c2520]">
                        {['en', 'id'].map((code) => (
                            <button key={code} type="button" onClick={() => setLocale(code)} aria-pressed={locale === code} className="px-2 py-1.5 uppercase opacity-40 aria-pressed:font-bold aria-pressed:opacity-100">
                                {code}
                            </button>
                        ))}
                    </div>
                </SettingRow>

                <SettingRow icon="apple" label={t.theme}>
                    <button type="button" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label={t.theme} aria-pressed={theme === 'dark'} className="grid size-10 place-items-center rounded-full border-2 border-ink bg-white text-[#1c2520] aria-pressed:bg-sun">
                        <Moon aria-hidden="true" className="size-4" />
                    </button>
                </SettingRow>

                {TOGGLES.map(({ key, icon }) => {
                    const [label, hint] = t.toggles[key];
                    const locked = key === 'share_calendar' && !calendarConnected && !settings[key];
                    // keterangan "hubungkan dulu" tidak relevan kalau kalender sudah terhubung
                    const showHint = key !== 'share_calendar' || !calendarConnected;

                    return (
                        <SettingRow key={key} icon={icon} label={label} hint={showHint ? hint : null} hintId={`${key}-hint`}>
                            <Switch label={label} describedBy={showHint ? `${key}-hint` : undefined} checked={settings[key]} disabled={locked || saving !== null} onChange={(value) => save(key, value)} />
                        </SettingRow>
                    );
                })}
            </ul>

            {failed && <p role="alert" className="mt-2 text-xs font-bold text-red-700 dark:text-red-300">{errors.value ?? t.saveFailed}</p>}
        </section>
    );
}
