import {NB_UI_THEME_HOST_CLASS, type NbThemeVars} from "./theme-contract";

/**
 * 将主题变量应用到指定 DOM 节点。
 */
export function applyThemeVars(target: HTMLElement, vars: NbThemeVars): void {
    for (const [key, value] of Object.entries(vars)) {
        if (typeof value === "string") {
            target.style.setProperty(key, value);
        }
    }
}

/**
 * 应用 nb-ui 主题变量，并确保目标节点带有主题宿主 class。
 */
export function applyNbTheme(target: HTMLElement, vars: NbThemeVars): void {
    target.classList.add(NB_UI_THEME_HOST_CLASS);
    applyThemeVars(target, vars);
}
