import { Link } from '@inertiajs/react';
import { useEffect } from 'react';
import { useAuthText } from '../../hooks/useAuthText';
import { usePreference } from '../../hooks/usePreference';
import Logo from './Logo';

const LOCALES = ['en', 'id'];

export default function AuthHeader() {
    const { t, locale, setLocale } = useAuthText();
    const [theme, setTheme] = usePreference('mady.theme', 'light');
    const isDark = theme === 'dark';

    useEffect(() => {
        document.documentElement.classList.toggle('dark', isDark);
        document.documentElement.lang = locale;
    }, [isDark, locale]);

    return (
        <header className="flex items-center gap-2 rounded-full border-2 border-ink bg-paper py-2 pr-2.5 pl-4 shadow-pop">
            <div className="mr-auto">
                <Logo />
            </div>

            <div className="flex rounded-full border-2 border-ink bg-white p-0.5">
                {LOCALES.map((code) => (
                    <button
                        key={code}
                        type="button"
                        onClick={() => setLocale(code)}
                        aria-pressed={locale === code}
                        className="size-7 rounded-full text-[11px] font-bold text-sky uppercase aria-pressed:bg-sun aria-pressed:text-[#1c2520]"
                    >
                        {code}
                    </button>
                ))}
            </div>

            <button
                type="button"
                onClick={() => setTheme(isDark ? 'light' : 'dark')}
                aria-label={t.theme}
                aria-pressed={isDark}
                className="grid size-10 place-items-center rounded-full border-2 border-ink"
            >
                <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
                    <path d="M20 14.5A8.5 8.5 0 0 1 9.500 4a8.5 8.5 0 1 0 10.5 10.500Z" />
                </svg>
            </button>

            <Link href="/register" prefetch className="rounded-full border-2 border-ink bg-sky px-4 py-2 text-sm font-bold text-white">
                {t.signUp}
            </Link>
        </header>
    );
}
