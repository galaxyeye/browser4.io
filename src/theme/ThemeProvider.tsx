import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from 'react';

export type Theme = 'light' | 'dark';

type ThemeContextValue = {
    theme: Theme;
    isDark: boolean;
    toggleTheme: () => void;
};

// Keep these keys in sync with public/showcase.html.
const THEME_STORAGE_KEY = 'b4-theme';
const LEGACY_THEME_STORAGE_KEY = 'browser4-theme';

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

function readStoredTheme(): Theme | null {
    if (typeof window === 'undefined') {
        return null;
    }

    try {
        const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
        if (stored === 'light' || stored === 'dark') {
            return stored;
        }

        // Migrate the key used by older versions of the homepage.
        const legacy = window.localStorage.getItem(LEGACY_THEME_STORAGE_KEY);
        if (legacy === 'light' || legacy === 'dark') {
            window.localStorage.setItem(THEME_STORAGE_KEY, legacy);
            return legacy;
        }
    } catch {
        // localStorage can be unavailable in strict privacy modes.
    }

    return null;
}

function getPreferredTheme(): Theme {
    const stored = readStoredTheme();
    if (stored) {
        return stored;
    }

    if (typeof window === 'undefined') {
        return 'dark';
    }

    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function ThemeProvider({ children }: { children: ReactNode }) {
    const [theme, setTheme] = useState<Theme>(() => getPreferredTheme());
    const [hasManualPreference, setHasManualPreference] = useState(() => readStoredTheme() !== null);

    useEffect(() => {
        if (typeof document === 'undefined') {
            return;
        }

        const root = document.documentElement;
        root.classList.toggle('dark', theme === 'dark');
        root.setAttribute('data-theme', theme);
        root.style.colorScheme = theme;
        try {
            window.localStorage.setItem(THEME_STORAGE_KEY, theme);
        } catch {
            // Ignore unavailable storage; the page still works for this session.
        }
    }, [theme]);

    useEffect(() => {
        if (typeof window === 'undefined') {
            return undefined;
        }

        const media = window.matchMedia('(prefers-color-scheme: dark)');
        const handleChange = (event: MediaQueryListEvent) => {
            if (!hasManualPreference) {
                setTheme(event.matches ? 'dark' : 'light');
            }
        };

        media.addEventListener('change', handleChange);
        return () => media.removeEventListener('change', handleChange);
    }, [hasManualPreference]);

    useEffect(() => {
        if (typeof window === 'undefined') {
            return undefined;
        }

        // Keep the homepage and the static showcase page in sync across tabs.
        const syncThemeFromStorage = () => {
            const stored = readStoredTheme();
            if (stored) {
                setHasManualPreference(true);
                setTheme(stored);
            }
        };

        const handleStorage = (event: StorageEvent) => {
            if (event.key === THEME_STORAGE_KEY || event.key === LEGACY_THEME_STORAGE_KEY) {
                syncThemeFromStorage();
            }
        };

        const handlePageShow = (event: PageTransitionEvent) => {
            if (event.persisted) {
                syncThemeFromStorage();
            }
        };

        window.addEventListener('storage', handleStorage);
        window.addEventListener('pageshow', handlePageShow);
        return () => {
            window.removeEventListener('storage', handleStorage);
            window.removeEventListener('pageshow', handlePageShow);
        };
    }, []);

    const toggleTheme = () => {
        setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
        setHasManualPreference(true);
    };

    const value = useMemo<ThemeContextValue>(
        () => ({
            theme,
            isDark: theme === 'dark',
            toggleTheme,
        }),
        [theme]
    );

    return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
    const context = useContext(ThemeContext);
    if (!context) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }
    return context;
}
