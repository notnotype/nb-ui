import {installTheme} from "../../src/theme/theme-loader";
import auroraTheme from "../../themes/aurora";
import editorialTheme from "../../themes/editorial";
import macosTheme from "../../themes/macos";
import quietTheme from "../../themes/quiet";
import terminalTheme from "../../themes/terminal";

/**
 * playground 装了哪些主题。
 *
 * 单独一个模块而不是塞进某个 composable，是为了**固定求值顺序**：配色 store 在创建时
 * 就把配色表定死了，所以「装主题」必须先于「建配色 store」发生。两个 composable 都从
 * 这里 import，ES 模块的求值顺序保证本文件的副作用先跑完。
 *
 * 装载顺序 = 主题切换器里的显示顺序（getInstalledThemes 按装载顺序返回）。
 *
 * 五套主题走的是**同一条装载路径**：editorial 是 nb-ui 的一方默认主题，其余四套是示范，
 * 没有任何一套享受特殊待遇。这是刻意的——主题包格式先在自己身上被验证一遍。
 */
for (const module of [editorialTheme, macosTheme, quietTheme, terminalTheme, auroraTheme]) {
    installTheme(module);
}

export const PLAYGROUND_DEFAULT_THEME = "editorial";
