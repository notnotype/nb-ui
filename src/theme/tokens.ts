/**
 * 设计 token 名单（编辑室草案 §4）。
 *
 * 值的事实源是 `src/tokens.css`，这里只登记名字与分组，用途有两个：
 * 给消费方一个可枚举的契约，以及给测试一条「tokens.css 是否声明齐全」的兜底断言。
 *
 * 与 `colorway/colorway-contract.ts` 的分工：那边是**随配色变化的颜色**，这边是**主题可以覆盖的形状与节奏**。
 * `--elevation-*` 是唯一的交界处——它是常量公式，但公式里引用了随主题变的 `--shadow-color`。
 */

/** 排版：界面字体、字号刻度、行高、字重 */
export const nbTypographyTokens = [
    "--font-ui",
    "--font-mono",
    "--text-2xs",
    "--text-xs",
    "--text-sm",
    "--text-md",
    "--text-lg",
    "--text-xl",
    "--leading-tight",
    "--leading-ui",
    "--leading-reading",
    "--weight-normal",
    "--weight-medium",
    "--weight-strong",
] as const;

/** 间距：4 的倍数，七级刻度（控制区内边距默认 --space-4/--space-5，面板间距默认 --space-6） */
export const nbSpacingTokens = [
    "--space-1",
    "--space-2",
    "--space-3",
    "--space-4",
    "--space-5",
    "--space-6",
    "--space-7",
    "--space-8",
] as const;

/** 圆角：三档。阅读区用 0 或 2px，不走这三档。 */
export const nbRadiusTokens = ["--radius-control", "--radius-panel", "--radius-pill"] as const;

/** 层级：阴影只给真正浮起的元素，且必须由 --shadow-color 推导 */
export const nbElevationTokens = ["--elevation-flat", "--elevation-popover", "--elevation-dialog"] as const;

/** 动效：prefers-reduced-motion 时时长全部降为 0 */
export const nbMotionTokens = ["--motion-fast", "--motion-base", "--motion-enter", "--ease-standard"] as const;

/** 五组 token 的合集 */
export const nbDesignTokens = [
    ...nbTypographyTokens,
    ...nbSpacingTokens,
    ...nbRadiusTokens,
    ...nbElevationTokens,
    ...nbMotionTokens,
] as const;

export type NbDesignToken = typeof nbDesignTokens[number];
