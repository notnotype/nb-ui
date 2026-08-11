import {readFileSync} from "node:fs";
import {join} from "node:path";
import {afterEach, describe, expect, it} from "vitest";
import auroraTheme from "../../themes/aurora";
import editorialTheme from "../../themes/editorial";
import macosTheme from "../../themes/macos";
import quietTheme from "../../themes/quiet";
import terminalTheme from "../../themes/terminal";
import type {NbThemeModule} from "./theme-manifest";
import {installTheme, resetInstalledThemes} from "./theme-loader";

/**
 * 随库发布的五套主题必须真的装得上（Task 146 批 3）。
 *
 * 这一份是**格式的自证**：editorial 是一方默认主题，但它和第三方主题走同一条装载路径，
 * 所以只要一方主题装不上，就说明格式或库的哪一条变了而没人跟着改。
 * 「先在自己身上验证一遍」这句话的落点就是这个文件。
 */

const THEMES: {dir: string; module: NbThemeModule}[] = [
    {dir: "editorial", module: editorialTheme},
    {dir: "macos", module: macosTheme},
    {dir: "quiet", module: quietTheme},
    {dir: "terminal", module: terminalTheme},
    {dir: "aurora", module: auroraTheme},
];

function readVarsCss(dir: string): string {
    return readFileSync(join(import.meta.dirname, "..", "..", "themes", dir, "vars.css"), "utf-8");
}

afterEach(() => {
    resetInstalledThemes();
});

describe("shipped theme packages", () => {
    it.each(THEMES)("installs $dir", ({module}) => {
        expect(() => installTheme(module)).not.toThrow();
    });

    it("installs all five side by side", () => {
        // 市场形态下「装了 N 套、激活 1 套」是常态，所以并存本身要能过
        for (const {module} of THEMES) {
            installTheme(module);
        }

        expect(THEMES.map(({module}) => module.manifest.id)).toEqual(["editorial", "macos", "quiet", "terminal", "aurora"]);
    });

    it.each(THEMES)("uses its directory name as the theme id: $dir", ({dir, module}) => {
        expect(module.manifest.id).toBe(dir);
    });

    /*
     * 主题与配色正交：任意主题 × 任意配色都应该成立。一旦 vars.css 里出现字面颜色，
     * 换一套配色就会露出一块与配色无关的死色，而且现象是「某个主题下颜色不对」，很难定位。
     *
     * 唯一的例外是纯白与纯黑的低透明度叠层——镜面高光和内阴影表达的是**光**不是颜色，
     * 没有对应的配色变量可用。所以规则收紧成：不许出现 hex，rgb() 只许是白或黑。
     */
    it.each(THEMES)("keeps literal colours out of $dir/vars.css", ({dir}) => {
        const css = readVarsCss(dir);

        expect(css.match(/#[0-9a-fA-F]{3,8}\b/g) ?? [], `${dir}/vars.css 出现了 hex 字面色`).toEqual([]);

        const functional = css.match(/\b(?:rgba?|hsla?|oklch|oklab|lab|lch|color)\([^)]*\)/g) ?? [];
        const notLight = functional.filter((value) => !/^rgb\(\s*(?:255\s+255\s+255|0\s+0\s+0)\s*\//.test(value));

        expect(notLight, `${dir}/vars.css 里这些取值既不是配色变量也不是纯白/纯黑叠层`).toEqual([]);
    });

    /*
     * 声明了却不在自己的主题块里取值 = 这个变量永远只有 fallback 那一个值，
     * 声明本身没有意义，且会白白占用一个全局变量名。
     */
    it.each(THEMES)("gives every declared variable a value in $dir/vars.css", ({dir, module}) => {
        const css = readVarsCss(dir);
        const unused = (module.manifest.declares ?? []).filter((declaration) => !css.includes(`${declaration.name}:`));

        expect(unused.map((declaration) => declaration.name), `${dir} 声明了这些变量却没给取值`).toEqual([]);
    });

    /*
     * 主题要按明暗分档就必须挂配色的**明暗属性**。绑配色身份（[data-nb-colorway="dark"]）
     * 对用户自定义的暗色配色一律失效，而失效时看不出任何报错，只是「换了个暗色配色玻璃就不对了」。
     */
    it.each(THEMES)("never keys off a colourway id in $dir/vars.css", ({dir}) => {
        // 只看真实选择器：注释里提到这个属性是允许的（正是用来解释为什么不能用）
        expect(readVarsCss(dir).replaceAll(/\/\*[\s\S]*?\*\//g, "")).not.toContain("data-nb-colorway");
    });

    it("gives macOS a dark-appearance glass recipe that differs from the light one", () => {
        // 上一轮实测查出的洞：整套玻璃配方只按亮色调过，brightness 与高光 alpha 在暗色下方向是反的
        const css = readVarsCss("macos");
        const dark = css.slice(css.indexOf('[data-nb-appearance="dark"]'));

        expect(dark, "macOS 缺暗色分档").not.toBe("");
        expect(dark).toContain("--glass-blur:");
        expect(dark).toContain("--glass-rim:");
        // 亮色是 brightness(1.06)（提亮），暗色必须是压暗
        expect(/brightness\(0\.\d+\)/.test(dark), "暗色玻璃仍在提亮，方向反了").toBe(true);
    });

    it("declares every glass variable macOS uses", () => {
        // 主题用了却没声明的变量拿不到 fallback，别的主题激活时引用它就是空值
        const css = readVarsCss("macos");
        const declared = new Set((macosTheme.manifest.declares ?? []).map((declaration) => declaration.name));
        const used = new Set(css.match(/--(?:glass|window)-[a-z-]+/g) ?? []);
        const undeclared = [...used].filter((name) => !declared.has(name as `--${string}`));

        expect(undeclared, "macOS 用了这些变量但 manifest 没声明").toEqual([]);
    });
});
