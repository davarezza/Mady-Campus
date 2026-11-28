import { authText } from '../lang/auth';
import { usePreference } from './usePreference';

export function useAuthText() {
    const [locale, setLocale] = usePreference('mady.locale', 'en');

    return { t: authText[locale] ?? authText.en, locale, setLocale };
}
