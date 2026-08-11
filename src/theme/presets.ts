import type {NbThemeVars} from "./theme-contract";

/**
 * nb-ui 内置主题预设（编辑室草案 §5 的新 5 套阵容）。
 *
 * 全部基于变量契约（NbThemeVars）定义，消费方 applyNbTheme 后所有组件自动换肤。
 *
 * - `sepia` / `light` / `dark` 的色值取自 NeuroBook 主仓 `app/utils/theme/theme-tokens.ts`，
 *   逐字对齐，主仓那份是事实源；这里只去掉 6 个领域专用变量，并补上 nb-ui 自有的三个。
 * - `midnight` / `slate` 是新主题，草案只给了定位没给色值，这是第一版（Task 146 D13），
 *   待 playground 逐套切过后按观感调整。
 * - 已下线：`catppuccin` / `dracula` / `monokai` / `one-dark-pro` / `tokyo-night`。
 *   旧 id 由 retiredThemeAliases 承接，不会静默回落到默认主题。
 *
 * 暗色的隐喻是「夜里的书桌」，不是「把纸调黑」，也不是高饱和紫粉。
 */
export type NbThemePresetId = "sepia" | "light" | "dark" | "midnight" | "slate";
export type ThemeAppearance = "light" | "dark";

/** 预设元信息：展示名与明暗归属。 */
export const nbThemePresetMeta: Record<NbThemePresetId, {label: string; appearance: ThemeAppearance}> = {
    sepia: {label: "Sepia Paper", appearance: "light"},
    light: {label: "Light Editorial", appearance: "light"},
    dark: {label: "Default Dark", appearance: "dark"},
    midnight: {label: "Deep Ink", appearance: "dark"},
    slate: {label: "Cold Stone", appearance: "dark"},
};

/** 预设 id 列表（用于切换器遍历）。 */
export const nbThemePresetIds = Object.keys(nbThemePresetMeta) as NbThemePresetId[];

/** 默认预设。与主仓口径一致：默认主题是 sepia。 */
export const NB_DEFAULT_PRESET_ID: NbThemePresetId = "sepia";

/**
 * 已下线主题 id 的迁移映射。
 *
 * 只作用于**读取旧配置**（localStorage / 持久化设置），不出现在主题选择器里。
 * 没有这一层的话，themeStore 对未知 id 静默回退默认主题——原本用 Dracula 的人某天
 * 打开会变成米黄纸，且没有任何提示。映射口径与编辑室草案 §5.2 一致。
 */
export const retiredThemeAliases: Record<string, NbThemePresetId> = {
    dracula: "slate",
    "tokyo-night": "slate",
    catppuccin: "slate",
    monokai: "midnight",
    "one-dark-pro": "dark",
};

// 面板浮层阴影：按明暗分档，深色更重、浅色更柔
const DARK_SHADOW = "0 1px 2px rgba(0, 0, 0, 0.45), 0 20px 48px rgba(0, 0, 0, 0.55)";
const LIGHT_SHADOW = "0 1px 2px rgba(15, 23, 42, 0.10), 0 18px 44px rgba(15, 23, 42, 0.14)";
// 模态遮罩：深色主题压黑、浅色主题用石板蓝灰避免死黑
const DARK_OVERLAY = "rgba(0, 0, 0, 0.5)";
const LIGHT_OVERLAY = "rgba(15, 23, 42, 0.35)";

/** 预设变量表：唯一色值来源。 */
export const nbThemePresets: Record<NbThemePresetId, NbThemeVars> = {
    sepia: {
        "--color-scheme": "light",
        "--bg-main": "#f4ecd8",
        "--bg-panel": "#fdf6e3",
        "--bg-sidebar": "#ebe0c8",
        "--bg-subtle": "color-mix(in srgb, #ebe0c8 78%, #fdf6e3)",
        "--bg-input": "#ebe0c8",
        "--bg-hover": "#e3d5b8",
        "--text-main": "#433422",
        "--text-secondary": "#786450",
        "--text-muted": "#b8a896",
        "--text-inverse": "#ffffff",
        "--border-color": "#d6c7a9",
        "--border-strong": "#cfbc96",
        "--border-accent": "color-mix(in srgb, #d97743 46%, #d6c7a9)",
        "--accent-main": "#d97743",
        "--accent-bg": "rgba(217, 119, 67, 0.15)",
        "--accent-text": "#b85a2a",
        "--status-info": "#4f6f73",
        "--status-info-bg": "rgba(79, 111, 115, 0.14)",
        "--status-info-border": "rgba(79, 111, 115, 0.35)",
        "--status-success": "#6f7f35",
        "--status-success-bg": "rgba(111, 127, 53, 0.16)",
        "--status-success-border": "rgba(111, 127, 53, 0.38)",
        "--status-warning": "#b86b00",
        "--status-warning-bg": "rgba(184, 107, 0, 0.15)",
        "--status-warning-border": "rgba(184, 107, 0, 0.34)",
        "--status-danger": "#a34d3f",
        "--status-danger-bg": "rgba(163, 77, 63, 0.13)",
        "--status-danger-border": "rgba(163, 77, 63, 0.34)",
        "--shadow-color": "#0f172a",
        "--selection-bg": "rgba(217, 119, 67, 0.28)",
        "--shadow-panel": LIGHT_SHADOW,
        "--overlay-bg": LIGHT_OVERLAY,
    },
    light: {
        "--color-scheme": "light",
        "--bg-main": "#f6f8fa",
        "--bg-panel": "#ffffff",
        "--bg-sidebar": "#f0f2f5",
        "--bg-subtle": "color-mix(in srgb, #f0f2f5 78%, #ffffff)",
        "--bg-input": "#f3f4f6",
        "--bg-hover": "#e6e8ec",
        "--text-main": "#111827",
        "--text-secondary": "#4b5563",
        "--text-muted": "#9ca3af",
        "--text-inverse": "#ffffff",
        "--border-color": "#e5e7eb",
        "--border-strong": "#d1d5db",
        "--border-accent": "color-mix(in srgb, #3b82f6 46%, #e5e7eb)",
        "--accent-main": "#3b82f6",
        "--accent-bg": "rgba(59, 130, 246, 0.12)",
        "--accent-text": "#2563eb",
        "--status-info": "#2563eb",
        "--status-info-bg": "rgba(37, 99, 235, 0.12)",
        "--status-info-border": "rgba(37, 99, 235, 0.28)",
        "--status-success": "#16a34a",
        "--status-success-bg": "rgba(22, 163, 74, 0.12)",
        "--status-success-border": "rgba(22, 163, 74, 0.28)",
        "--status-warning": "#b45309",
        "--status-warning-bg": "rgba(180, 83, 9, 0.12)",
        "--status-warning-border": "rgba(180, 83, 9, 0.30)",
        "--status-danger": "#dc2626",
        "--status-danger-bg": "rgba(220, 38, 38, 0.10)",
        "--status-danger-border": "rgba(220, 38, 38, 0.26)",
        "--shadow-color": "#0f172a",
        "--selection-bg": "rgba(59, 130, 246, 0.24)",
        "--shadow-panel": LIGHT_SHADOW,
        "--overlay-bg": LIGHT_OVERLAY,
    },
    dark: {
        "--color-scheme": "dark",
        "--bg-main": "#18181b",
        "--bg-panel": "#252529",
        "--bg-sidebar": "#1e1e22",
        "--bg-subtle": "color-mix(in srgb, #1e1e22 78%, #252529)",
        "--bg-input": "#121214",
        "--bg-hover": "#313137",
        "--text-main": "#fafafa",
        "--text-secondary": "#d4d4d8",
        "--text-muted": "#a1a1aa",
        "--text-inverse": "#000000",
        "--border-color": "#3f3f46",
        "--border-strong": "#4e4e54",
        "--border-accent": "color-mix(in srgb, #f59e0b 46%, #3f3f46)",
        "--accent-main": "#f59e0b",
        "--accent-bg": "rgba(245, 158, 11, 0.15)",
        "--accent-text": "#fbbd23",
        "--status-info": "#60a5fa",
        "--status-info-bg": "rgba(96, 165, 250, 0.16)",
        "--status-info-border": "rgba(96, 165, 250, 0.32)",
        "--status-success": "#22c55e",
        "--status-success-bg": "rgba(34, 197, 94, 0.14)",
        "--status-success-border": "rgba(34, 197, 94, 0.30)",
        "--status-warning": "#f59e0b",
        "--status-warning-bg": "rgba(245, 158, 11, 0.15)",
        "--status-warning-border": "rgba(245, 158, 11, 0.32)",
        "--status-danger": "#fb7185",
        "--status-danger-bg": "rgba(251, 113, 133, 0.14)",
        "--status-danger-border": "rgba(251, 113, 133, 0.32)",
        "--shadow-color": "#000000",
        "--selection-bg": "rgba(245, 158, 11, 0.34)",
        "--shadow-panel": DARK_SHADOW,
        "--overlay-bg": DARK_OVERLAY,
    },
    /*
     * 深墨（midnight）：比 dark 更低亮度，为长时间夜间写作准备。
     * 底色压到近黑，文字用暖白而非纯白以降低眩光，强调色从 dark 的琥珀降饱和为黄铜，
     * 状态色统一降饱和，避免在低亮度底上刺眼。第一版取值，待观感确认（D13）。
     */
    midnight: {
        "--color-scheme": "dark",
        "--bg-main": "#0d0d10",
        "--bg-panel": "#141418",
        "--bg-sidebar": "#101014",
        "--bg-subtle": "color-mix(in srgb, #101014 78%, #141418)",
        "--bg-input": "#08080a",
        "--bg-hover": "#1e1e24",
        "--text-main": "#e8e6e3",
        "--text-secondary": "#b4b1ac",
        "--text-muted": "#7a7873",
        "--text-inverse": "#0d0d10",
        "--border-color": "#2a2a31",
        "--border-strong": "#3a3a43",
        "--border-accent": "color-mix(in srgb, #c89a5b 46%, #2a2a31)",
        "--accent-main": "#c89a5b",
        "--accent-bg": "rgba(200, 154, 91, 0.15)",
        "--accent-text": "#dbb078",
        "--status-info": "#7fa6c9",
        "--status-info-bg": "rgba(127, 166, 201, 0.14)",
        "--status-info-border": "rgba(127, 166, 201, 0.30)",
        "--status-success": "#7fa87a",
        "--status-success-bg": "rgba(127, 168, 122, 0.14)",
        "--status-success-border": "rgba(127, 168, 122, 0.30)",
        "--status-warning": "#c89a5b",
        "--status-warning-bg": "rgba(200, 154, 91, 0.15)",
        "--status-warning-border": "rgba(200, 154, 91, 0.32)",
        "--status-danger": "#c97b76",
        "--status-danger-bg": "rgba(201, 123, 118, 0.14)",
        "--status-danger-border": "rgba(201, 123, 118, 0.32)",
        "--shadow-color": "#000000",
        "--selection-bg": "rgba(200, 154, 91, 0.30)",
        "--shadow-panel": DARK_SHADOW,
        "--overlay-bg": DARK_OVERLAY,
    },
    /*
     * 冷石（slate）：中性偏冷，承接原 dracula / tokyo-night / catppuccin 的使用者。
     * 保留程序员暗色主题的冷灰蓝调，但把强调色从高饱和紫粉换成克制的钢蓝；
     * 文本对比度高于 midnight，适合白天关灯或强光环境。第一版取值，待观感确认（D13）。
     */
    slate: {
        "--color-scheme": "dark",
        "--bg-main": "#14171c",
        "--bg-panel": "#1b1f26",
        "--bg-sidebar": "#171b21",
        "--bg-subtle": "color-mix(in srgb, #171b21 78%, #1b1f26)",
        "--bg-input": "#10131a",
        "--bg-hover": "#252b34",
        "--text-main": "#dbe1e8",
        "--text-secondary": "#a8b2be",
        "--text-muted": "#717d8a",
        "--text-inverse": "#14171c",
        "--border-color": "#2f3742",
        "--border-strong": "#3f4956",
        "--border-accent": "color-mix(in srgb, #6aa3d8 46%, #2f3742)",
        "--accent-main": "#6aa3d8",
        "--accent-bg": "rgba(106, 163, 216, 0.15)",
        "--accent-text": "#8dbbe6",
        "--status-info": "#6aa3d8",
        "--status-info-bg": "rgba(106, 163, 216, 0.15)",
        "--status-info-border": "rgba(106, 163, 216, 0.32)",
        "--status-success": "#7fb98a",
        "--status-success-bg": "rgba(127, 185, 138, 0.14)",
        "--status-success-border": "rgba(127, 185, 138, 0.30)",
        "--status-warning": "#d6a862",
        "--status-warning-bg": "rgba(214, 168, 98, 0.14)",
        "--status-warning-border": "rgba(214, 168, 98, 0.30)",
        "--status-danger": "#e0808c",
        "--status-danger-bg": "rgba(224, 128, 140, 0.14)",
        "--status-danger-border": "rgba(224, 128, 140, 0.32)",
        "--shadow-color": "#000000",
        "--selection-bg": "rgba(106, 163, 216, 0.32)",
        "--shadow-panel": DARK_SHADOW,
        "--overlay-bg": DARK_OVERLAY,
    },
};

/**
 * 历史默认主题别名：现在与预设 dark / light 同源，避免两套"默认色值"漂移。
 * 新代码请直接用 nbThemePresets。
 */
export const defaultDarkTheme = nbThemePresets.dark;
export const defaultLightTheme = nbThemePresets.light;
