import {readFileSync} from "node:fs";
import {join} from "node:path";
import {describe, expect, it} from "vitest";
import {nbDesignTokens} from "./tokens";
import {nbColorwayVarKeys} from "../colorway/colorway-contract";

/**
 * 设计 token 层兜底（编辑室草案 §4 / Task 146 D11）。
 *
 * 值的事实源是 src/tokens.css，名单在 theme/tokens.ts。两边任一侧漏改都会在这里失败。
 */

function readTokensCss(): string {
    return readFileSync(join(import.meta.dirname, "..", "tokens.css"), "utf-8");
}

describe("nb-ui design tokens", () => {
    it("declares every registered token in tokens.css", () => {
        const css = readTokensCss();
        const missing = nbDesignTokens.filter((token) => !css.includes(`${token}:`));

        expect(missing, `tokens.css 里缺少这些 token 的声明: ${missing.join(", ")}`).toEqual([]);
    });

    it("keeps design tokens out of the per-theme colour contract", () => {
        // 排版/间距/圆角/动效不随主题变化，混进颜色契约会让每套预设重复声明一遍
        const overlap = nbDesignTokens.filter((token) => (nbColorwayVarKeys as readonly string[]).includes(token));

        expect(overlap, `这些 token 不该同时出现在颜色契约里: ${overlap.join(", ")}`).toEqual([]);
    });

    it("derives elevation from the themed shadow colour, not fixed rgba", () => {
        // 草案 §4.4：阴影必须走 --shadow-color，否则换主题时阴影不跟着变
        const css = readTokensCss();
        const elevationLines = css
            .split(/\r?\n/)
            .filter((line) => /--elevation-(popover|dialog):/.test(line));

        expect(elevationLines).toHaveLength(2);
        for (const line of elevationLines) {
            expect(line, `${line.trim()} 没有引用 --shadow-color`).toContain("var(--shadow-color");
        }
    });

    it("zeroes motion durations under prefers-reduced-motion", () => {
        const css = readTokensCss();
        const reducedBlock = css.slice(css.indexOf("prefers-reduced-motion"));

        for (const token of ["--motion-fast", "--motion-base", "--motion-enter"]) {
            expect(reducedBlock, `${token} 未在 reduced-motion 下归零`).toContain(`${token}: 0ms`);
        }
    });

    it("declares tokens only at :root, never per theme host", () => {
        // applyColorway 会给每个主题宿主加 .nb-ui-colorway，而 html 与 body 都是宿主。
        // 一旦 tokens.css 也按宿主声明，body 就会把 html 上的覆盖遮住，换肤层直接失效，
        // 且现象是「变量改了但元素没变」。2026-08-10 实测踩过这个坑，这条守住它。
        // 只看选择器：注释里提到这个 class 名是允许的（正是用来解释为什么不能用）。
        const withoutComments = readTokensCss().replaceAll(/\/\*[\s\S]*?\*\//g, "");

        expect(withoutComments, "tokens.css 不得按 .nb-ui-colorway 宿主重复声明 token，否则根级覆盖会被遮住").not.toContain(
            ".nb-ui-colorway",
        );
    });
});
