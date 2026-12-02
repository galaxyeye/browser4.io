import { useEffect, useState } from 'react';
import { Bot, Copy, Check, Github, Terminal, Sparkles, ChevronDown, ChevronUp } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import clsx from 'clsx';
import { useTheme } from '../theme/ThemeProvider';
import GitHubStars from './GitHubStars';

const VERB_KEYS = ['browse', 'automate', 'observe', 'scrape', 'study', 'investigate', 'extract', 'browse', 'monitor',
    'crawl', 'automate', 'extract', 'browse', 'automate', 'study', 'understand', 'investigate'];
const ADJECTIVE_KEYS = ['fast', 'powerful', 'intelligent', 'optimized'];
const ADJECTIVE_ROTATION_INTERVAL_MS = 15_000;

interface InstallMethod {
    key: string;
    command: string;
    label?: string;
    prompt?: boolean;
    recommended?: boolean;
}

function InstallMethodRow({
    method,
    copiedKey,
    handleCopy,
    isDark,
    t,
}: {
    method: InstallMethod;
    copiedKey: string | null;
    handleCopy: (text: string, key: string) => void;
    isDark: boolean;
    t: (key: string) => string;
}) {
    return (
        <div>
            {method.label ? (
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-500 mb-1 mt-2 first:mt-0">
                    <span>{method.label}</span>
                    {method.recommended ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-[10px] font-semibold">
                            <Sparkles className="w-3 h-3" />
                            {t('hero.install.recommendedBadge')}
                        </span>
                    ) : null}
                </div>
            ) : null}
            <div className="flex items-center gap-2 group min-w-0">
                <code className={clsx(
                    'flex-1 min-w-0 font-mono text-xs sm:text-sm rounded-lg px-3 sm:px-4 py-2 select-all whitespace-pre-wrap break-all',
                    isDark
                        ? 'bg-slate-950 text-slate-200 border'
                        : 'bg-slate-900 text-slate-100 border',
                    method.prompt
                        ? 'border-emerald-500/40'
                        : (isDark ? 'border-slate-800' : 'border-slate-700')
                )}>
                    {!method.prompt ? <span className="text-slate-500 select-none">$ </span> : null}
                    {method.command}
                </code>
                <button
                    onClick={() => handleCopy(method.command, method.key)}
                    className={clsx(
                        'shrink-0 inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-lg border text-xs transition-all',
                        isDark
                            ? 'border-slate-700 text-slate-400 hover:border-slate-500 hover:text-white'
                            : 'border-slate-200 text-slate-500 hover:border-slate-400 hover:text-slate-700'
                    )}
                    title={t('hero.install.copyButton')}
                >
                    {copiedKey === method.key ? (
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                    ) : (
                        <Copy className="w-3.5 h-3.5" />
                    )}
                    <span className="hidden sm:inline">{copiedKey === method.key ? t('hero.install.copied') : t('hero.install.copyButton')}</span>
                </button>
            </div>
        </div>
    );
}

export default function Hero() {
    const { t, i18n } = useTranslation();
    const { isDark } = useTheme();
    const [verbIndex, setVerbIndex] = useState(0);
    const [adjectiveIndex, setAdjectiveIndex] = useState(() => Math.floor(Math.random() * ADJECTIVE_KEYS.length));
    const [copiedKey, setCopiedKey] = useState<string | null>(null);
    const [showAllMethods, setShowAllMethods] = useState(false);
    const showcaseHref = `/showcase.html?lang=${i18n.language.startsWith('zh') ? 'zh' : 'en'}`;
    
    // Get translated verbs and calculate max width.
    // CJK characters are ~1em wide, Latin characters ~1ch wide.
    const verbs = VERB_KEYS.map(key => t(`hero.verbs.${key}`));
    const VERB_SLOT_WIDTH_CH = Math.max(...verbs.map((token) => token.length));
    const isCJK = /^zh/.test(i18n.language);
    const widthUnit = isCJK ? 'em' : 'ch';
    const VERB_TEMPO_WAVE_MS = [
        520, 360, 220, 160, 140, 180, 260, 420, 640, 420, 260, 180,
        5200, 3600, 2200, 1600, 1400, 1800, 2600, 4200, 6400, 4200, 2600, 1800,
        150, 150, 150, 100, 100, 100, 100, 100, 150, 150, 150, 150,
    ];
    
    const handleCopy = (text: string, key: string) => {
        navigator.clipboard.writeText(text);
        setCopiedKey(key);
        setTimeout(() => setCopiedKey(null), 2000);
    };

    const installMethods = [
        { key: 'aiInstruction', command: t('hero.install.aiInstruction'), label: t('hero.install.aiMethod'), prompt: true, recommended: true },
        { key: 'npmInstall', command: t('hero.install.npmInstall'), label: t('hero.install.npmMethod') },
        { key: 'curlCommand', command: t('hero.install.curlCommand'), label: t('hero.install.curlMethod') },
        { key: 'psCommand', command: t('hero.install.psCommand'), label: t('hero.install.psMethod') },
    ];

    useEffect(() => {
        if (typeof window === 'undefined') {
            return undefined;
        }

        const media = window.matchMedia('(prefers-reduced-motion: reduce)');
        if (media.matches) {
            return undefined;
        }

        let tempoIndex = 0;
        let verbTimeoutId: number | undefined;
        const scheduleVerbRotation = () => {
            const delay = VERB_TEMPO_WAVE_MS[tempoIndex % VERB_TEMPO_WAVE_MS.length];
            tempoIndex += 1;
            verbTimeoutId = window.setTimeout(() => {
                setVerbIndex((prev) => (prev + 1) % VERB_KEYS.length);
                scheduleVerbRotation();
            }, delay);
        };

        scheduleVerbRotation();

        const adjectiveTimer = window.setInterval(() => {
            setAdjectiveIndex((prev) => (prev + 1) % ADJECTIVE_KEYS.length);
        }, ADJECTIVE_ROTATION_INTERVAL_MS);

        return () => {
            if (verbTimeoutId) {
                window.clearTimeout(verbTimeoutId);
            }
            window.clearInterval(adjectiveTimer);
        };
    }, []);

    return (
        <section id="hero" className="relative overflow-hidden bg-white text-slate-900 dark:bg-slate-950 dark:text-white">
            <div className="absolute inset-0 bg-gradient-to-br from-white via-slate-50 to-white dark:from-slate-900 dark:via-slate-950 dark:to-slate-900" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,rgba(56,189,248,0.18),transparent_55%)] dark:bg-[radial-gradient(circle_at_50%_120%,rgba(56,189,248,0.1),transparent_50%)]" />

            <div className="relative max-w-5xl mx-auto px-4 sm:px-6 py-16 sm:py-24 lg:py-28 text-center">
                <div className="inline-flex items-center justify-center gap-2 px-5 py-2 bg-sky-500/10 border border-sky-500/20 text-sky-600 dark:text-sky-400 rounded-full mb-8">
                    <Bot className="w-4 h-4" />
                    <span className="text-sm font-medium">{t('hero.badge')}</span>
                </div>

                <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-slate-900 dark:text-white mb-6 leading-tight tracking-tight dark:drop-shadow-[0_10px_35px_rgba(45,212,191,0.15)]">
                    {t('hero.title').split('{{verb}}')[0]}
                    <span
                        className={`inline-flex text-sky-600 dark:text-sky-300 ${isCJK ? 'justify-center' : 'justify-start'}`}
                        aria-live="polite"
                        style={{ width: `${VERB_SLOT_WIDTH_CH}${widthUnit}` }}
                    >
                        {verbs[verbIndex]}
                    </span>
                    {t('hero.title').split('{{verb}}').slice(1).join('')}
                </h1>

                <p className="text-xl sm:text-2xl md:text-[26px] text-slate-600 dark:text-slate-300 mb-8 font-light max-w-3xl mx-auto">
                    {t('hero.subtitle').split('{{adjective}}')[0]}
                    <span className="text-sky-600 dark:text-sky-300" aria-live="polite">
                        {t(`hero.adjectives.${ADJECTIVE_KEYS[adjectiveIndex]}`)}
                    </span>
                    {t('hero.subtitle').split('{{adjective}}').slice(1).join('')}
                </p>

                <div className="flex flex-wrap justify-center items-center gap-3 sm:gap-4 mb-10 sm:mb-14">
                    <a
                        href={showcaseHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-6 py-3 sm:px-10 sm:py-4 bg-sky-500 hover:bg-sky-400 text-white rounded-xl font-semibold transition-all transform hover:scale-[1.03] shadow-lg shadow-sky-500/30"
                    >
                        {t('hero.getStarted')}
                    </a>
                    <a
                        href="https://github.com/platonai/Browser4"
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={t('nav.starOnGitHub')}
                        className="inline-flex items-center gap-2.5 px-5 py-3 sm:px-8 sm:py-4 border border-slate-200 dark:border-slate-700/80 text-slate-700 dark:text-white/80 rounded-xl font-semibold transition-all hover:border-slate-400 dark:hover:border-slate-500/80"
                    >
                        <Github className="w-5 h-5" aria-hidden="true" />
                        <GitHubStars alt={t('nav.starOnGitHub')} />
                    </a>
                </div>

                {/* Installation Guide */}
                <div className="mb-10 sm:mb-14 max-w-2xl mx-auto">
                    <div className={clsx(
                        'relative overflow-hidden rounded-2xl border shadow-lg',
                        isDark
                            ? 'bg-slate-900/80 border-slate-700/80 shadow-slate-900/20'
                            : 'bg-white/80 border-slate-200 shadow-slate-200/30'
                    )}>
                        <div className="flex items-center gap-2 px-5 py-3 border-b border-slate-200 dark:border-slate-700/60">
                            <Terminal className="w-4 h-4 text-sky-500 dark:text-sky-400" />
                            <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                                {t('hero.install.label')}
                            </span>
                        </div>
                        <div className="p-4 sm:p-5 space-y-2">
                            {installMethods
                                .filter((m) => m.recommended)
                                .map((method) => (
                                    <InstallMethodRow key={method.key} method={method} copiedKey={copiedKey} handleCopy={handleCopy} isDark={isDark} t={t} />
                                ))}
                            <div className={clsx(
                                'overflow-hidden transition-all duration-300 ease-in-out',
                                showAllMethods ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
                            )}>
                                <div className="space-y-2 pt-2">
                                    {installMethods
                                        .filter((m) => !m.recommended)
                                        .map((method) => (
                                            <InstallMethodRow key={method.key} method={method} copiedKey={copiedKey} handleCopy={handleCopy} isDark={isDark} t={t} />
                                        ))}
                                </div>
                            </div>
                            <button
                                onClick={() => setShowAllMethods((v) => !v)}
                                className={clsx(
                                    'w-full flex items-center justify-center gap-1.5 py-2 text-xs font-medium rounded-lg border transition-all mt-2',
                                    isDark
                                        ? 'border-slate-700 text-slate-400 hover:border-slate-500 hover:text-slate-200'
                                        : 'border-slate-200 text-slate-500 hover:border-slate-400 hover:text-slate-700'
                                )}
                            >
                                {showAllMethods ? (
                                    <>
                                        <ChevronUp className="w-3.5 h-3.5" />
                                        {t('hero.install.showLess')}
                                    </>
                                ) : (
                                    <>
                                        <ChevronDown className="w-3.5 h-3.5" />
                                        {t('hero.install.showMore')}
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
