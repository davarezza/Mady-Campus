import { Moon } from 'lucide-react';
import { usePreference } from '../../hooks/usePreference';
import { useText } from '../../hooks/useText';
import { appText } from '../../lang/app';
import Logo from '../Auth/Logo';

export default function AppHeader() {
    const { t, locale, setLocale } = useText(appText);
    const [theme, setTheme] = usePreference('mady.theme', 'light');

    return (
        <header className="flex items-center gap-2 border-b-2 border-ink px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3">
            <div className="mr-auto">
                <Logo />
            </div>

            <div className="flex items-center rounded-full border-2 border-ink bg-white px-1.5 text-sm text-[#1c2520]">
                {['en', 'id'].map((code, index) => (
                    <span key={code} className="flex items-center">
                        {index > 0 && <span aria-hidden="true" className="text-gray-300">|</span>}
                        <button type="button" onClick={() => setLocale(code)} aria-pressed={locale === code} className="px-1.5 py-2 text-gray-400 uppercase aria-pressed:font-bold aria-pressed:text-[#1c2520]">
                            {code}
                        </button>
                    </span>
                ))}
            </div>

            <button type="button" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label={t.theme} aria-pressed={theme === 'dark'} className="grid size-10 place-items-center rounded-full border-2 border-ink bg-white text-[#1c2520]">
                <Moon aria-hidden="true" className="size-4" />
            </button>
        </header>
    );
}
