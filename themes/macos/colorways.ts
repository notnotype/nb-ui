import type {NbColorwayVars} from "../../src/colorway/colorway-contract";
import type {ColorwayMeta} from "../../src/colorway/colorway-store";
import {nbColorways} from "../../src/colorway/presets";

/**
 * macOS 自带的两套配色。
 *
 * 「主题带配色」是真实需求而不是花活：这套玻璃在通用 dark 下会发灰——通用 dark 的面色
 * （#252529）是给实心面板调的，透明化之后与底纹混出来的是脏灰。玻璃要的是更冷、
 * 对比更高的一组底色。
 *
 * 但这不构成「必须用我的配色」：`defaultColorway` 是**默认值不是约束**，
 * 用户切到 sepia 或 midnight 一样成立，只是观感不同。
 *
 * 取值方式：从内置配色 spread 出来只改几项。这是刻意的——自带配色是为了修正冲突，
 * 不是为了重造一份 33 色，从零手写只会让两份色值各自漂移。
 */
export const macosColorways: Record<string, NbColorwayVars> = {
    "macos-light": {
        ...nbColorways.light,
        // macOS 的系统强调色（System Blue）。内置 light 用的是 Tailwind blue-500，偏紫。
        "--accent-main": "#007aff",
        "--accent-bg": "rgba(0, 122, 255, 0.12)",
        "--accent-text": "#0060df",
        "--border-accent": "color-mix(in srgb, #007aff 46%, #e5e7eb)",
        "--selection-bg": "rgba(0, 122, 255, 0.24)",
        // 玻璃面透出来的是这两个色，需要比内置 light 更接近纯白，否则透完偏灰
        "--bg-panel": "#ffffff",
        "--bg-sidebar": "#f5f5f7",
        "--bg-subtle": "color-mix(in srgb, #f5f5f7 78%, #ffffff)",
    },
    "macos-dark": {
        ...nbColorways.dark,
        "--accent-main": "#0a84ff",
        "--accent-bg": "rgba(10, 132, 255, 0.16)",
        "--accent-text": "#5eb0ff",
        "--border-accent": "color-mix(in srgb, #0a84ff 46%, #3f3f46)",
        "--selection-bg": "rgba(10, 132, 255, 0.34)",
        // 冷一档、暗一档：暗色玻璃是压暗不是提亮，底色太亮会把折射糊平
        "--bg-main": "#1c1c1e",
        "--bg-panel": "#2c2c2e",
        "--bg-sidebar": "#232325",
        "--bg-subtle": "color-mix(in srgb, #232325 78%, #2c2c2e)",
        "--bg-input": "#161618",
        "--bg-hover": "#3a3a3c",
        "--border-color": "#3a3a3c",
        "--border-strong": "#48484a",
    },
};

export const macosColorwayMeta: Record<string, ColorwayMeta> = {
    "macos-light": {label: "macOS Light", appearance: "light"},
    "macos-dark": {label: "macOS Dark", appearance: "dark"},
};
