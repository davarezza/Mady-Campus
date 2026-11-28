import { usePreference } from './usePreference';

export function useText(dictionary) {
    const [locale, setLocale] = usePreference('mady.locale', 'en');

    return { t: dictionary[locale] ?? dictionary.en, locale, setLocale };
}
