import i18next from 'i18next';
import en from './locales/en.json';
import ptBR from './locales/pt-BR.json';

export const SUPPORTED_LOCALES = ['en', 'pt-BR'] as const;
export type Locale = (typeof SUPPORTED_LOCALES)[number];
export const FALLBACK_LOCALE: Locale = 'en';

function isPortuguese(tag: string): boolean {
  return tag.toLowerCase() === 'pt' || tag.toLowerCase().startsWith('pt-') || tag.toLowerCase().startsWith('pt_');
}

/**
 * Picks the best supported locale from the device/browser language list.
 * Anything Portuguese maps to `pt-BR`; anything English maps to `en`; the rest falls back to `en`.
 */
export function detectLocale(languages: readonly string[] = navigator.languages): Locale {
  const list = languages.length > 0 ? languages : [navigator.language];
  for (const candidate of list) {
    const tag = candidate.toLowerCase();
    if (isPortuguese(tag)) return 'pt-BR';
    if (tag === 'en' || tag.startsWith('en-') || tag.startsWith('en_')) return 'en';
  }
  return FALLBACK_LOCALE;
}

const i18n = i18next.createInstance();

/**
 * Initializes i18next from bundled resources and the detected device locale.
 * There is no in-app language selector: the locale is fixed for the session by the browser/device language.
 */
export function initI18n(locale: Locale = detectLocale()): Locale {
  i18n.init({
    lng: locale,
    fallbackLng: FALLBACK_LOCALE,
    supportedLngs: [...SUPPORTED_LOCALES],
    resources: {
      en: { translation: en },
      'pt-BR': { translation: ptBR },
    },
    interpolation: { escapeValue: false },
  });

  document.documentElement.lang = locale;
  return locale;
}

/** BCP 47 tag for `Intl`/`toLocale*` formatting, matching the active locale. */
export function formatLocale(): string {
  return i18n.language === 'pt-BR' ? 'pt-BR' : 'en-US';
}

export const t = i18n.t.bind(i18n);

export default i18n;
