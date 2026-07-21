import {readdirSync, readFileSync, statSync} from "node:fs";
import {join} from "node:path";
import {describe, expect, it} from "vitest";
import {NB_UI_ICON_SAFELIST} from "./uno-safelist";

/** 递归收集目录下的 .vue/.ts 文件 */
function collectFiles(dir: string): string[] {
    const result: string[] = [];
    for (const name of readdirSync(dir)) {
        const full = join(dir, name);
        if (statSync(full).isDirectory()) {
            result.push(...collectFiles(full));
        } else if (/\.(vue|ts)$/.test(name) && !name.endsWith(".test.ts")) {
            result.push(full);
        }
    }
    return result;
}

describe("nb-ui icon safelist", () => {
    // 兜底：组件里新增内置图标而忘记登记 uno-safelist.ts 时在此失败
    it("covers every i-lucide-* class used in component sources", () => {
        const componentsDir = join(import.meta.dirname, "components");
        const used = new Set<string>();
        for (const file of collectFiles(componentsDir)) {
            for (const match of readFileSync(file, "utf-8").matchAll(/i-lucide-[a-z0-9-]+/g)) {
                used.add(match[0]);
            }
        }
        const registered = new Set<string>(NB_UI_ICON_SAFELIST);
        const missing = [...used].filter((icon) => !registered.has(icon));

        expect(used.size).toBeGreaterThan(0);
        expect(missing, `未登记进 NB_UI_ICON_SAFELIST 的图标: ${missing.join(", ")}`).toEqual([]);
    });
});
