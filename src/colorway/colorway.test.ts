import {describe, expect, it, vi} from "vitest";
import {applyColorway} from "./apply-colorway";
import {NB_UI_COLORWAY_HOST_CLASS, nbColorwayVarKeys} from "./colorway-contract";
import {
    defaultDarkColorway,
    defaultLightColorway,
    nbColorwayIds,
    nbColorwayMeta,
    nbColorways,
    retiredColorwayAliases,
} from "./presets";
import {createColorwayStore} from "./colorway-store";

describe("nb-ui colorway", () => {
    it("applies colorway host class and color scheme token", () => {
        const target = document.createElement("div");

        applyColorway(target, defaultDarkColorway);

        expect(target.classList.contains(NB_UI_COLORWAY_HOST_CLASS)).toBe(true);
        expect(target.style.getPropertyValue("--color-scheme")).toBe("dark");
    });

    it("provides dark and light colorways", () => {
        expect(defaultDarkColorway["--color-scheme"]).toBe("dark");
        expect(defaultLightColorway["--color-scheme"]).toBe("light");
        expect(defaultDarkColorway["--bg-main"]).not.toBe(defaultLightColorway["--bg-main"]);
    });

    it("aliases default colorways to the preset table (single source)", () => {
        expect(defaultDarkColorway).toBe(nbColorways.dark);
        expect(defaultLightColorway).toBe(nbColorways.light);
    });

    // 兜底：新增契约键后漏补某套配色会在这里失败
    it("covers every contract key in every colorway", () => {
        for (const id of nbColorwayIds) {
            const colorway = nbColorways[id];
            for (const key of nbColorwayVarKeys) {
                expect(colorway[key], `${id} 缺少 ${key}`).toBeTruthy();
            }
            expect(colorway["--color-scheme"]).toBe(nbColorwayMeta[id].appearance);
        }
    });

    // 编辑室草案 §5.1 的新阵容：砍掉 5 套程序员生态配色后只剩这 5 套
    it("ships exactly the editorial five-colorway lineup", () => {
        expect(nbColorwayIds).toEqual(["sepia", "light", "dark", "midnight", "slate"]);
    });

    // 下线的 id 必须都有接替目标，否则等于静默回退默认配色
    it("maps every retired colorway id onto a live colorway", () => {
        for (const [retired, target] of Object.entries(retiredColorwayAliases)) {
            expect(nbColorwayIds, `${retired} 的接替目标 ${target} 不存在`).toContain(target);
            expect(nbColorwayIds, `${retired} 仍在在售阵容里，不该出现在别名表`).not.toContain(retired);
        }
    });
});

describe("nb-ui colorway store", () => {
    it("applies the default colorway and persists switches", () => {
        const store = createColorwayStore({storageKey: "test-colorway-a"});

        store.initColorway();
        expect(store.current.value).toBe("sepia");
        expect(document.documentElement.style.getPropertyValue("--color-scheme")).toBe("light");

        store.setColorway("dark");
        expect(store.current.value).toBe("dark");
        expect(localStorage.getItem("test-colorway-a")).toBe("dark");
        expect(document.documentElement.style.colorScheme).toBe("dark");
        localStorage.removeItem("test-colorway-a");
    });

    it("restores the stored colorway on init and rejects unknown ids", () => {
        localStorage.setItem("test-colorway-b", "midnight");
        const store = createColorwayStore({storageKey: "test-colorway-b"});
        store.initColorway();
        expect(store.current.value).toBe("midnight");

        localStorage.setItem("test-colorway-b", "not-a-theme");
        store.initColorway();
        expect(store.current.value).toBe("sepia");
        localStorage.removeItem("test-colorway-b");
    });

    // 下线配色的老用户不该某天打开变成默认配色
    it("migrates retired colorway ids through the alias layer", () => {
        const store = createColorwayStore({storageKey: "test-colorway-retired"});

        localStorage.setItem("test-colorway-retired", "dracula");
        store.initColorway();
        expect(store.current.value).toBe("slate");

        localStorage.setItem("test-colorway-retired", "monokai");
        store.initColorway();
        expect(store.current.value).toBe("midnight");

        localStorage.setItem("test-colorway-retired", "one-dark-pro");
        store.initColorway();
        expect(store.current.value).toBe("dark");

        localStorage.removeItem("test-colorway-retired");
    });

    it("keeps working when localStorage throws", () => {
        const spy = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
            throw new Error("quota");
        });
        const store = createColorwayStore({storageKey: "test-colorway-c"});

        expect(() => store.setColorway("light")).not.toThrow();
        expect(store.current.value).toBe("light");
        spy.mockRestore();
    });

    it("supports custom colorway tables", () => {
        const store = createColorwayStore({
            storageKey: "test-colorway-d",
            defaultId: "brand",
            colorways: {brand: {"--color-scheme": "dark", "--bg-main": "#000"}},
            meta: {brand: {label: "Brand", appearance: "dark"}},
            aliases: {},
        });

        expect(store.colorwayIds).toEqual(["brand"]);
        store.initColorway();
        expect(store.current.value).toBe("brand");
        localStorage.removeItem("test-colorway-d");
    });

    /*
     * 主题要按明暗分档就只能靠这个属性——CSS 选不了 style.colorScheme。
     * 少写这一行的后果是玻璃配方在暗色配色下沿用亮色取值（brightness 提亮、白色高光），
     * 方向正好是反的，且不会报任何错。
     */
    it("mirrors the colorway appearance onto data-nb-appearance", () => {
        const store = createColorwayStore({storageKey: "test-colorway-appearance"});

        store.setColorway("dark");
        expect(document.documentElement.dataset.nbAppearance).toBe("dark");

        store.setColorway("sepia");
        expect(document.documentElement.dataset.nbAppearance).toBe("light");

        localStorage.removeItem("test-colorway-appearance");
    });
});
