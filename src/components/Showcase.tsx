import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import clsx from 'clsx';
import { ChevronDown, ChevronUp, Copy, Check, Terminal, Sparkles, Layers, Eye, FileText, Boxes, Network, Bot, Wrench, Database, Bug, Monitor, Globe, Palette, Search, Filter } from 'lucide-react';
import CATEGORIES, { DIFFICULTY_META, type ShowcaseCase, type ShowcaseCategory, type Difficulty } from '../lib/showcaseData';

const CATEGORY_ICONS: Record<string, typeof Terminal> = {
    web: Globe,
    form: Boxes,
    extract: Database,
    visual: Eye,
    compare: Network,
    file: FileText,
    swarm: Sparkles,
    agent: Bot,
    advanced: Wrench,
    sql: Database,
    crawl: Bug,
    cli: Terminal,
    multibrowser: Globe,
    powercss: Palette,
};

type DifficultyFilter = 'all' | Difficulty;

function CaseCard({ caseItem, categoryId }: { caseItem: ShowcaseCase; categoryId: string }) {
    const [open, setOpen] = useState(false);
    const [copied, setCopied] = useState(false);
    const { i18n } = useTranslation();
    const isZh = i18n.language.startsWith('zh');
    const meta = DIFFICULTY_META[caseItem.difficulty];

    const currentPrompt = isZh ? caseItem.promptZh : caseItem.promptEn;

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(currentPrompt);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            /* ignore */
        }
    };

    return (
        <div
            id={`${categoryId}-${caseItem.id}`}
            className="group rounded-2xl border border-slate-200 bg-white/70 p-5 transition hover:-translate-y-0.5 hover:border-sky-500/40 hover:shadow-lg hover:shadow-slate-200/50 dark:border-slate-800 dark:bg-slate-900/70 dark:hover:shadow-none"
        >
            <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-center gap-2 min-w-0">
                    <span className="text-xl shrink-0" aria-hidden="true">{caseItem.emoji}</span>
                    <h4 className="font-semibold text-sm leading-snug truncate">{isZh ? caseItem.titleZh : caseItem.titleEn}</h4>
                </div>
                <span className={clsx(
                    'inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10px] font-medium shrink-0',
                    meta.color
                )}>
                    <span>{meta.emoji}</span>
                    {isZh ? meta.label : meta.labelEn}
                </span>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-400 mb-3 line-clamp-2 leading-relaxed">
                {isZh ? caseItem.descZh : caseItem.descEn}
            </p>

            <div className="text-[10px] text-slate-500 dark:text-slate-500 font-medium mb-3">
                <span className="opacity-70">{isZh ? '技术栈' : 'Stack'}:</span> {isZh ? caseItem.stackZh : caseItem.stackEn}
            </div>

            <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                className="inline-flex items-center gap-1 text-xs font-medium text-sky-600 dark:text-sky-400 hover:text-sky-500"
                aria-expanded={open}
            >
                {open ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                {open ? (isZh ? '收起 Prompt' : 'Hide Prompt') : (isZh ? '查看 Prompt' : 'Show Prompt')}
            </button>

            {open && (
                <div className="mt-3 relative">
                    <pre className="text-xs leading-relaxed p-3 pr-11 rounded-xl bg-slate-950 text-slate-100 overflow-x-auto whitespace-pre-wrap break-words font-mono">
{currentPrompt}
                    </pre>
                    <button
                        type="button"
                        onClick={copy}
                        className="absolute top-2 right-2 p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-white/10 transition"
                        aria-label={copied ? (isZh ? '已复制' : 'Copied') : (isZh ? '复制 Prompt' : 'Copy Prompt')}
                    >
                        {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                </div>
            )}
        </div>
    );
}

function CategorySection({ category, difficultyFilter }: { category: ShowcaseCategory; difficultyFilter: DifficultyFilter }) {
    const { t, i18n } = useTranslation();
    const isZh = i18n.language.startsWith('zh');
    const Icon = CATEGORY_ICONS[category.id] || Sparkles;

    const filtered = difficultyFilter === 'all'
        ? category.cases
        : category.cases.filter((c) => c.difficulty === difficultyFilter);

    if (filtered.length === 0) return null;

    return (
        <section id={category.id} className="scroll-mt-24">
            <div className="mb-6 sm:mb-8">
                <div className="flex items-center gap-3 mb-2">
                    <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-sky-500/15 to-violet-500/15 border border-sky-500/20 text-sky-600 dark:text-sky-400">
                        <Icon className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <div>
                        <h3 className="text-xl sm:text-2xl font-bold tracking-tight flex items-center gap-2">
                            <span>{category.emoji}</span>
                            <span>{isZh ? category.titleZh : category.titleEn}</span>
                        </h3>
                    </div>
                    <span className="ml-auto text-xs font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {filtered.length}/{category.cases.length}
                    </span>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-400 pl-13 ml-13" style={{ paddingLeft: '3.25rem' }}>
                    {isZh ? category.descZh : category.descEn}
                </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {filtered.map((c) => (
                    <CaseCard key={c.id} caseItem={c} categoryId={category.id} />
                ))}
            </div>
        </section>
    );
}

export default function Showcase() {
    const { t, i18n } = useTranslation();
    const isZh = i18n.language.startsWith('zh');
    const [activeCategory, setActiveCategory] = useState<string | null>(null);
    const [difficultyFilter, setDifficultyFilter] = useState<DifficultyFilter>('all');

    useEffect(() => {
        document.title = `${isZh ? 'Showcase 案例集' : 'Showcase Cases'} · Browser4`;
    }, [isZh]);

    const handleCategoryClick = (id: string) => {
        setActiveCategory(id);
        const el = document.getElementById(id);
        if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    };

    const filteredCategories = activeCategory
        ? CATEGORIES.filter((c) => c.id === activeCategory)
        : CATEGORIES;

    return (
        <section id="showcase" className="relative overflow-hidden bg-white text-slate-900 dark:bg-slate-950 dark:text-white">
            {/* Background */}
            <div className="absolute inset-0 bg-gradient-to-b from-white via-slate-50 to-white dark:from-slate-950 dark:via-slate-950 dark:to-slate-900" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_-10%,rgba(56,189,248,0.12),transparent_55%)] dark:bg-[radial-gradient(circle_at_50%_-10%,rgba(56,189,248,0.08),transparent_55%)]" />

            <div className="relative max-w-7xl mx-auto px-6 py-12 sm:py-20">
                {/* Hero */}
                <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-14">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-violet-500/10 border border-violet-500/20 text-violet-600 dark:text-violet-400 rounded-full mb-6">
                        <Sparkles className="w-4 h-4" aria-hidden="true" />
                        <span className="text-sm font-medium">
                            {isZh ? `${CATEGORIES.length} 个分类 · ${CATEGORIES.reduce((a, c) => a + c.cases.length, 0)} 个案例` : `${CATEGORIES.length} categories · ${CATEGORIES.reduce((a, c) => a + c.cases.length, 0)} cases`}
                        </span>
                    </div>
                    <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight mb-5">
                        Browser4 <span className="bg-gradient-to-r from-sky-500 via-violet-500 to-fuchsia-500 bg-clip-text text-transparent">
                            {isZh ? 'Showcase 案例集' : 'Showcase Cases'}
                        </span>
                    </h1>
                    <p className="text-lg sm:text-xl text-slate-600 dark:text-slate-300 font-light leading-relaxed">
                        {isZh
                            ? '从日常浏览到集群爬取，从简单点击到 Agent 自主调研——每个案例都附带可直接运行的 Prompt。'
                            : 'From daily browsing to swarm crawling, from simple clicks to autonomous agent research — every case ships with a runnable prompt.'}
                    </p>
                </div>

                {/* Filter bar */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8 sm:mb-10">
                    {/* Difficulty filter */}
                    <div className="inline-flex items-center gap-1 p-1 rounded-xl border border-slate-200 bg-slate-100/80 dark:border-slate-800 dark:bg-slate-900/80 self-start">
                        <span className="px-3 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                            <Filter className="w-3 h-3" />
                            {isZh ? '难度' : 'Difficulty'}
                        </span>
                        {(['all', 'easy', 'medium', 'hard'] as const).map((d) => (
                            <button
                                key={d}
                                type="button"
                                onClick={() => setDifficultyFilter(d)}
                                aria-pressed={difficultyFilter === d}
                                className={clsx(
                                    'px-3 py-1.5 rounded-lg text-xs font-medium transition',
                                    difficultyFilter === d
                                        ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white'
                                        : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                                )}
                            >
                                {d === 'all'
                                    ? (isZh ? '全部' : 'All')
                                    : `${DIFFICULTY_META[d as Difficulty].emoji} ${isZh ? DIFFICULTY_META[d as Difficulty].label : DIFFICULTY_META[d as Difficulty].labelEn}`}
                            </button>
                        ))}
                    </div>

                    {/* Reset */}
                    {(activeCategory || difficultyFilter !== 'all') && (
                        <button
                            type="button"
                            onClick={() => { setActiveCategory(null); setDifficultyFilter('all'); }}
                            className="text-sm font-medium text-sky-600 dark:text-sky-400 hover:text-sky-500 self-start sm:self-auto"
                        >
                            {isZh ? '重置筛选' : 'Reset'}
                        </button>
                    )}
                </div>

                {/* Category chips */}
                <div className="mb-12 -mx-3 px-3 overflow-x-auto pb-2">
                    <div className="flex flex-nowrap gap-2 min-w-max">
                        <button
                            type="button"
                            onClick={() => setActiveCategory(null)}
                            aria-pressed={activeCategory === null}
                            className={clsx(
                                'inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-sm font-medium transition shrink-0',
                                activeCategory === null
                                    ? 'bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-900 dark:border-white'
                                    : 'bg-white text-slate-700 border-slate-200 hover:border-sky-500/40 hover:text-sky-600 dark:bg-slate-900 dark:text-slate-300 dark:border-slate-800 dark:hover:text-sky-400 dark:hover:border-sky-500/40'
                            )}
                        >
                            <Search className="w-4 h-4" />
                            {isZh ? '全部分类' : 'All'}
                        </button>
                        {CATEGORIES.map((cat) => {
                            const count = difficultyFilter === 'all'
                                ? cat.cases.length
                                : cat.cases.filter((c) => c.difficulty === difficultyFilter).length;
                            return (
                                <button
                                    key={cat.id}
                                    type="button"
                                    onClick={() => handleCategoryClick(cat.id)}
                                    aria-pressed={activeCategory === cat.id}
                                    className={clsx(
                                        'inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-sm font-medium transition shrink-0',
                                        activeCategory === cat.id
                                            ? 'bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-900 dark:border-white'
                                            : count === 0
                                                ? 'bg-slate-50 text-slate-400 border-slate-200 dark:bg-slate-900 dark:text-slate-600 dark:border-slate-800'
                                                : 'bg-white text-slate-700 border-slate-200 hover:border-sky-500/40 hover:text-sky-600 dark:bg-slate-900 dark:text-slate-300 dark:border-slate-800 dark:hover:text-sky-400 dark:hover:border-sky-500/40'
                                    )}
                                >
                                    <span>{cat.emoji}</span>
                                    <span className="whitespace-nowrap">{isZh ? cat.titleZh : cat.titleEn}</span>
                                    <span className="text-[10px] opacity-60">({count})</span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Categories + cases */}
                <div className="space-y-14 sm:space-y-20">
                    {filteredCategories.map((cat) => (
                        <CategorySection key={cat.id} category={cat} difficultyFilter={difficultyFilter} />
                    ))}
                </div>

                {/* Footer note */}
                <div className="mt-20 sm:mt-28 text-center max-w-2xl mx-auto">
                    <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-br from-sky-500/15 to-violet-500/15 border border-sky-500/20 text-sky-600 dark:text-sky-400 mb-5">
                        <Terminal className="w-6 h-6" aria-hidden="true" />
                    </div>
                    <h3 className="text-lg sm:text-xl font-semibold mb-2">
                        {isZh ? '准备好跑起来了吗？' : 'Ready to run?'}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">
                        {isZh
                            ? '安装 browser4-cli，把上面任意一个 Prompt 丢给你的 Agent，就能看到它完整执行。'
                            : 'Install browser4-cli, hand any prompt above to your agent, and watch it run end to end.'}
                    </p>
                    <a
                        href="#code-examples"
                        className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white rounded-xl bg-gradient-to-r from-sky-500 to-violet-500 hover:from-sky-400 hover:to-violet-400"
                    >
                        {isZh ? '安装并开始' : 'Install and start'} →
                    </a>
                </div>
            </div>
        </section>
    );
}
