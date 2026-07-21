export const NB_UI_THEME_HOST_CLASS = "nb-ui-theme";

export const nbThemeVarKeys = [
    "--color-scheme",
    "--bg-main",
    "--bg-panel",
    "--bg-subtle",
    "--bg-hover",
    "--bg-input",
    "--text-main",
    "--text-secondary",
    "--text-muted",
    "--text-inverse",
    "--border-color",
    "--border-strong",
    "--accent-main",
    "--accent-bg",
    "--accent-text",
    "--status-success",
    "--status-warning",
    "--status-danger",
    "--shadow-panel",
    "--overlay-bg",
] as const;

export type NbThemeVarKey = typeof nbThemeVarKeys[number];

/**
 * 组件库消费的基础 CSS 变量。
 * 产品可以补充额外 --* 变量；库组件只依赖 nbThemeVarKeys 中的公共变量。
 * 内置色值预设见 ./presets.ts（defaultDarkTheme / defaultLightTheme 也在那里，与预设同源）。
 */
export type NbThemeVars = Partial<Record<NbThemeVarKey, string>> & {
    [key: `--${string}`]: string | undefined;
};
