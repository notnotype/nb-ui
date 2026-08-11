import {createThemeStore} from "../../../src/theme";

/**
 * playground 的主题会话（模块层单例）。
 * 画廊页需要在同一套主题状态下渲染，所以不能每个页面各建一个 store。
 */
const store = createThemeStore({storageKey: "nb-ui-playground-theme"});

export function useTheme() {
    return store;
}
