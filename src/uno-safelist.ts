/**
 * nb-ui 组件内部写死的图标类清单。
 *
 * 消费方的 uno.config.ts 必须 safelist 这些类（linked 包源码的按需提取不可靠）：
 * ```ts
 * import {NB_UI_ICON_SAFELIST} from "@notnotype/nb-ui/uno";
 * export default defineConfig({safelist: [...NB_UI_ICON_SAFELIST]});
 * ```
 * 组件新增内置图标时在此登记；tests 里有"源码图标 ⊆ 本清单"的兜底断言。
 */
export const NB_UI_ICON_SAFELIST = [
    "i-lucide-loader-2",
    "i-lucide-check",
    "i-lucide-check-circle-2",
    "i-lucide-alert-triangle",
    "i-lucide-circle-x",
    "i-lucide-info",
    "i-lucide-x",
    "i-lucide-chevron-down",
    "i-lucide-chevron-left",
    "i-lucide-chevron-right",
    "i-lucide-inbox",
    "i-lucide-grip-vertical",
    "i-lucide-folder",
    "i-lucide-folder-open",
    "i-lucide-file",
] as const;
