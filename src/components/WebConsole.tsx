import { useState } from 'react';
import { Bot, Check, Copy, Globe, Sparkles, Zap } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../theme/ThemeProvider';

const B4H_URL = 'http://localhost:18182/';

export default function WebConsole() {
    const { t } = useTranslation();
    const { isDark } = useTheme();
    const [copied, setCopied] = useState(false);

    const steps = [
        t('webConsole.quickstart.step1'),
        t('webConsole.quickstart.step2'),
        t('webConsole.quickstart.step3')
    ];

    const capabilities = [
        { icon: Sparkles, key: 'general' },
        { icon: Globe, key: 'browser' },
        { icon: Zap, key: 'instant' }
    ];

    const handleCopy = () => {
        navigator.clipboard.writeText(B4H_URL);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <section id="web-console" className="relative overflow-hidden py-16 sm:py-24 bg-white text-slate-900 dark:bg-slate-900 dark:text-white">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_85%_10%,rgba(14,165,233,0.10),transparent_55%)] dark:bg-[radial-gradient(circle_at_85%_10%,rgba(14,165,233,0.08),transparent_55%)]" />

            <div className="relative max-w-7xl mx-auto px-4 sm:px-6">
                <div className="text-center mb-10 sm:mb-16">
                    <div className="inline-flex items-center gap-2 px-4 py-2 bg-sky-100 border border-sky-200 rounded-full mb-4 text-sky-600 dark:bg-sky-500/10 dark:border-sky-500/20 dark:text-sky-300">
                        <Bot className="w-4 h-4" />
                        <span className="text-sm font-medium">{t('webConsole.badge')}</span>
                    </div>
                    <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold">{t('webConsole.title')}</h2>
                    <p className="mt-4 text-base sm:text-xl text-slate-600 dark:text-slate-400 max-w-3xl mx-auto">
                        {t('webConsole.subtitle')}
                    </p>
                    <p className="mt-3 text-sm text-slate-500 dark:text-slate-500">
                        {t('webConsole.aliases')}
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:gap-8 lg:grid-cols-[1.05fr_0.95fr]">
                    <article className="bg-gradient-to-br from-white/90 to-slate-100/90 dark:from-slate-900/70 dark:to-slate-950/80 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-8">
                        <p className="text-sm text-slate-500 uppercase tracking-[0.3em] mb-3">{t('webConsole.quickstart.label')}</p>

                        <ol className="space-y-3 mb-6">
                            {steps.map((step, index) => (
                                <li key={step} className="flex gap-3">
                                    <span className="shrink-0 inline-flex items-center justify-center w-7 h-7 rounded-full bg-sky-100 text-sky-600 text-sm font-semibold dark:bg-sky-500/15 dark:text-sky-300">
                                        {index + 1}
                                    </span>
                                    <span className="text-slate-600 dark:text-slate-300 leading-relaxed pt-0.5">{step}</span>
                                </li>
                            ))}
                        </ol>

                        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 font-mono text-sm text-slate-100 overflow-x-auto dark:bg-slate-950">
                            <div className="text-slate-500 text-xs mb-1">{t('webConsole.quickstart.commandLabel')}</div>
                            <div><span className="text-slate-500">$</span> browser4-cli status</div>
                            <div className="text-slate-400"># → Server browser4-rest is running at http://127.0.0.1:18182</div>
                        </div>

                        <div className="mt-4">
                            <p className="text-xs font-medium text-slate-500 dark:text-slate-500 mb-2">{t('webConsole.quickstart.urlLabel')}</p>
                            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                                <a
                                    href={B4H_URL}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex-1 min-w-0 font-mono text-sm px-4 py-2 rounded-lg bg-slate-100 text-sky-600 hover:text-sky-500 select-all break-all transition-colors dark:bg-slate-950/60 dark:text-sky-400 dark:hover:text-sky-300"
                                >
                                    {B4H_URL}
                                </a>
                                <button
                                    type="button"
                                    onClick={handleCopy}
                                    className="shrink-0 inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-slate-300 text-slate-600 hover:border-slate-400 hover:text-slate-900 transition-colors text-sm dark:border-slate-700 dark:text-slate-300 dark:hover:border-slate-500 dark:hover:text-white"
                                >
                                    {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                                    <span>{copied ? t('webConsole.quickstart.copied') : t('webConsole.quickstart.copy')}</span>
                                </button>
                            </div>
                        </div>

                        <p className="mt-4 text-sm text-slate-500 leading-relaxed">{t('webConsole.quickstart.note')}</p>
                    </article>

                    <div className="grid grid-cols-1 gap-3 sm:gap-4">
                        {capabilities.map((capability) => (
                            <article
                                key={capability.key}
                                className="bg-white/85 border border-slate-200 rounded-2xl p-4 sm:p-5 transition hover:-translate-y-0.5 hover:border-sky-500/40 dark:bg-slate-900/50 dark:border-slate-800"
                            >
                                <div className="inline-flex p-2.5 rounded-xl bg-sky-100 text-sky-600 mb-3 dark:bg-sky-500/10 dark:text-sky-300">
                                    <capability.icon className="w-5 h-5" />
                                </div>
                                <h3 className="text-lg font-semibold mb-1">{t(`webConsole.capabilities.${capability.key}.title`)}</h3>
                                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                                    {t(`webConsole.capabilities.${capability.key}.description`)}
                                </p>
                            </article>
                        ))}
                    </div>
                </div>

                <div className="mt-5 sm:mt-8 grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2">
                    <article className={`rounded-2xl border p-5 sm:p-6 ${
                        isDark ? 'border-slate-800 bg-slate-950/50' : 'border-slate-200 bg-slate-50'
                    }`}>
                        <h3 className="text-lg font-semibold mb-2">{t('webConsole.notes.general.title')}</h3>
                        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                            {t('webConsole.notes.general.description')}
                        </p>
                    </article>
                    <article className={`rounded-2xl border p-5 sm:p-6 ${
                        isDark ? 'border-emerald-500/20 bg-emerald-500/5' : 'border-emerald-200 bg-emerald-50/60'
                    }`}>
                        <h3 className="text-lg font-semibold mb-2">{t('webConsole.notes.browser.title')}</h3>
                        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                            {t('webConsole.notes.browser.description')}
                        </p>
                    </article>
                </div>
            </div>
        </section>
    );
}
