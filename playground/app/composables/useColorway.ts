import {createColorwayStore} from "../../../src/colorway";

/**
 * playground 的配色会话（模块层单例）。
 * 画廊页需要在同一套配色下渲染，所以不能每个页面各建一个 store。
 *
 * 持久化键从 `nb-ui-playground-theme` 改成 `-colorway`：`-theme` 现在归主题轴
 * （见 ./useTheme.ts）。旧值会被主题轴当作未知 id 拒掉并回落到默认主题，
 * playground 是开发工程，不为此加迁移层。
 */
const store = createColorwayStore({storageKey: "nb-ui-playground-colorway"});

export function useColorway() {
    return store;
}
