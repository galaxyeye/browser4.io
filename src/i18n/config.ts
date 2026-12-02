import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import en from './locales/en.json';
import zh from './locales/zh.json';

const LANG_STORAGE_KEY = 'b4-lang';
const LEGACY_LANG_STORAGE_KEY = 'i18nextLng';

type SupportedLanguage = 'en' | 'zh';

function normalizeLanguage(value: string | null | undefined): SupportedLanguage | null {
    if (!value) {
        return null;
    }

    const normalized = value.toLowerCase();
    if (normalized.startsWith('zh')) {
        return 'zh';
    }
    if (normalized.startsWith('en')) {
        return 'en';
    }
    return null;
}

function readStoredLanguage(): SupportedLanguage | null {
    if (typeof window === 'undefined') {
        return null;
    }

    try {
        const stored = normalizeLanguage(window.localStorage.getItem(LANG_STORAGE_KEY));
        if (stored) {
            return stored;
        }

        // Migrate the key used by older versions of the homepage.
        const legacy = normalizeLanguage(window.localStorage.getItem(LEGACY_LANG_STORAGE_KEY));
        if (legacy) {
            window.localStorage.setItem(LANG_STORAGE_KEY, legacy);
            return legacy;
        }
    } catch {
        // localStorage can be unavailable in strict privacy modes.
    }

    return null;
}

// Make the shared preference available before i18next detects the language.
readStoredLanguage();

function persistLanguage(language: string | undefined) {
    const normalized = normalizeLanguage(language);
    if (!normalized || typeof window === 'undefined') {
        return;
    }

    try {
        window.localStorage.setItem(LANG_STORAGE_KEY, normalized);
    } catch {
        // localStorage can be unavailable in strict privacy modes.
    }
}

i18n
    .use(LanguageDetector)
    .use(initReactI18next)
    .init({
        resources: {
            en: {
                translation: en
            },
            zh: {
                translation: zh
            }
        },
        fallbackLng: 'en',
        supportedLngs: ['en', 'zh'],
        load: 'languageOnly',
        interpolation: {
            escapeValue: false
        },
        detection: {
            order: ['localStorage', 'navigator'],
            lookupLocalStorage: LANG_STORAGE_KEY,
            caches: ['localStorage']
        }
    })
    .then(() => persistLanguage(i18n.language));

// The detector may cache a regional tag (e.g. zh-CN); normalize it to the
// plain language code shared with public/showcase.html.
i18n.on('languageChanged', (language) => persistLanguage(language));

function syncLanguageFromStorage() {
    const stored = readStoredLanguage();
    if (stored && normalizeLanguage(i18n.language) !== stored) {
        void i18n.changeLanguage(stored);
    }
}

if (typeof window !== 'undefined') {
    // Keep the homepage and the static showcase page in sync across tabs.
    window.addEventListener('storage', (event) => {
        if (event.key === LANG_STORAGE_KEY || event.key === LEGACY_LANG_STORAGE_KEY) {
            syncLanguageFromStorage();
        }
    });

    // Re-read preferences when the page is restored from the back/forward cache.
    window.addEventListener('pageshow', (event) => {
        if (event.persisted) {
            syncLanguageFromStorage();
        }
    });
}

export default i18n;
