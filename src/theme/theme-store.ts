import {readonly, ref} from "vue";
import type {Ref} from "vue";
import {applyNbTheme} from "./apply-theme";
import type {NbThemeVars} from "./theme-contract";
import {NB_DEFAULT_PRESET_ID, nbThemePresetMeta, nbThemePresets, retiredThemeAliases, type NbThemePresetId, type ThemeAppearance} from "./presets";

/** 主题元信息：展示名与明暗归属 */
export type ThemeMeta = {label: string; appearance: ThemeAppearance};

export type ThemeStore<Id extends string> = {
    /** 当前主题 id（只读） */
    current: Readonly<Ref<Id>>;
    themeIds: Id[];
    themeMeta: Record<Id, ThemeMeta>;
    themes: Record<Id, NbThemeVars>;
    /** 切换主题并持久化到 localStorage */
    setTheme: (id: Id) => void;
    /** app 根组件挂载时调用一次：从 localStorage 恢复上次选择并应用 */
    initTheme: () => void;
};

export type ThemeStoreOptions<Id extends string> = {
    /** localStorage 键，各消费应用唯一（如 "nb-template-theme"） */
    storageKey: string;
    defaultId?: Id;
    /** 缺省用 nb-ui 内置 5 套预设；派生项目可传自己的主题表 */
    themes?: Record<Id, NbThemeVars>;
    meta?: Record<Id, ThemeMeta>;
    /**
     * 已下线主题 id 的迁移映射，只作用于读取旧的持久化值。
     * 缺省用 nb-ui 内置的 retiredThemeAliases；传自定义主题表时应一并传自己的映射。
     */
    aliases?: Record<string, Id>;
};

/**
 * 创建主题会话（应用/持久化/启动恢复的单一来源）。
 *
 * 消费方在模块层调用一次即得全局单例：
 * ```ts
 * const store = createThemeStore({storageKey: "my-app-theme"});
 * export function useTheme() { return store; }
 * ```
 */
export function createThemeStore<Id extends string = NbThemePresetId>(options: ThemeStoreOptions<Id>): ThemeStore<Id> {
    // 缺省绑定内置预设；Id 默认为 NbThemePresetId 时这两个断言恒真
    const themes = options.themes ?? (nbThemePresets as Record<Id, NbThemeVars>);
    const meta = options.meta ?? (nbThemePresetMeta as Record<Id, ThemeMeta>);
    const themeIds = Object.keys(meta) as Id[];
    const defaultId = options.defaultId ?? (NB_DEFAULT_PRESET_ID as Id);
    const aliases = options.aliases ?? (retiredThemeAliases as Record<string, Id>);
    const current = ref(defaultId) as Ref<Id>;

    function isThemeId(value: string | null): value is Id {
        return value !== null && (themeIds as string[]).includes(value);
    }

    /**
     * 解析持久化下来的主题 id。
     * 已下线的 id 走别名映射落到接替它的主题，而不是静默回退默认主题——
     * 后者会让原本用 Dracula 的人某天打开变成米黄纸，且没有任何提示。
     */
    function resolveStoredId(value: string | null): Id {
        if (isThemeId(value)) {
            return value;
        }
        if (value !== null && Object.hasOwn(aliases, value)) {
            const mapped = aliases[value];
            if (mapped !== undefined && isThemeId(mapped)) {
                return mapped;
            }
        }
        return defaultId;
    }

    /**
     * 把主题变量写入 <html> 与 <body>，并同步 color-scheme。
     * color-scheme 影响浏览器原生 UI（滚动条、原生下拉、表单控件）的明暗表现。
     */
    function applyTheme(id: Id): void {
        const vars = themes[id];
        applyNbTheme(document.documentElement, vars);
        applyNbTheme(document.body, vars);
        document.documentElement.style.colorScheme = meta[id].appearance;
    }

    function setTheme(id: Id): void {
        current.value = id;
        if (typeof document === "undefined") {
            return;
        }
        applyTheme(id);
        try {
            localStorage.setItem(options.storageKey, id);
        } catch {
            // 隐私模式等场景 localStorage 不可用时静默忽略
        }
    }

    function initTheme(): void {
        if (typeof document === "undefined") {
            return;
        }
        let stored: string | null = null;
        try {
            stored = localStorage.getItem(options.storageKey);
        } catch {
            stored = null;
        }
        current.value = resolveStoredId(stored);
        applyTheme(current.value);
    }

    return {
        current: readonly(current) as Readonly<Ref<Id>>,
        themeIds,
        themeMeta: meta,
        themes,
        setTheme,
        initTheme,
    };
}
