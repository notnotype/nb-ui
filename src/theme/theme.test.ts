import {describe, expect, it, vi} from "vitest";
import {applyNbTheme} from "./apply-theme";
import {NB_UI_THEME_HOST_CLASS, nbThemeVarKeys} from "./theme-contract";
import {defaultDarkTheme, defaultLightTheme, nbThemePresetIds, nbThemePresetMeta, nbThemePresets} from "./presets";
import {createThemeStore} from "./theme-store";

describe("nb-ui theme", () => {
    it("applies theme host class and color scheme token", () => {
        const target = document.createElement("div");

        applyNbTheme(target, defaultDarkTheme);

        expect(target.classList.contains(NB_UI_THEME_HOST_CLASS)).toBe(true);
        expect(target.style.getPropertyValue("--color-scheme")).toBe("dark");
    });

    it("provides dark and light presets", () => {
        expect(defaultDarkTheme["--color-scheme"]).toBe("dark");
        expect(defaultLightTheme["--color-scheme"]).toBe("light");
        expect(defaultDarkTheme["--bg-main"]).not.toBe(defaultLightTheme["--bg-main"]);
    });

    it("aliases default themes to presets (single source)", () => {
        expect(defaultDarkTheme).toBe(nbThemePresets.dark);
        expect(defaultLightTheme).toBe(nbThemePresets.light);
    });

    // 兜底：新增契约键后漏补某套预设会在这里失败
    it("covers every contract key in every preset", () => {
        for (const id of nbThemePresetIds) {
            const preset = nbThemePresets[id];
            for (const key of nbThemeVarKeys) {
                expect(preset[key], `${id} 缺少 ${key}`).toBeTruthy();
            }
            expect(preset["--color-scheme"]).toBe(nbThemePresetMeta[id].appearance);
        }
    });
});

describe("nb-ui theme store", () => {
    it("applies the default preset and persists switches", () => {
        const store = createThemeStore({storageKey: "test-theme-a"});

        store.initTheme();
        expect(store.current.value).toBe("dark");
        expect(document.documentElement.style.getPropertyValue("--color-scheme")).toBe("dark");

        store.setTheme("light");
        expect(store.current.value).toBe("light");
        expect(localStorage.getItem("test-theme-a")).toBe("light");
        expect(document.documentElement.style.colorScheme).toBe("light");
        localStorage.removeItem("test-theme-a");
    });

    it("restores the stored theme on init and rejects unknown ids", () => {
        localStorage.setItem("test-theme-b", "dracula");
        const store = createThemeStore({storageKey: "test-theme-b"});
        store.initTheme();
        expect(store.current.value).toBe("dracula");

        localStorage.setItem("test-theme-b", "not-a-theme");
        store.initTheme();
        expect(store.current.value).toBe("dark");
        localStorage.removeItem("test-theme-b");
    });

    it("keeps working when localStorage throws", () => {
        const spy = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
            throw new Error("quota");
        });
        const store = createThemeStore({storageKey: "test-theme-c"});

        expect(() => store.setTheme("light")).not.toThrow();
        expect(store.current.value).toBe("light");
        spy.mockRestore();
    });

    it("supports custom theme tables", () => {
        const store = createThemeStore({
            storageKey: "test-theme-d",
            defaultId: "brand",
            themes: {brand: {"--color-scheme": "dark", "--bg-main": "#000"}},
            meta: {brand: {label: "Brand", appearance: "dark"}},
        });

        expect(store.themeIds).toEqual(["brand"]);
        store.initTheme();
        expect(store.current.value).toBe("brand");
        localStorage.removeItem("test-theme-d");
    });
});
