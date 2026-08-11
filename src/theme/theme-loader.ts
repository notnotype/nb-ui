import type {Component} from "vue";
import type {NbColorwayVars} from "../colorway/colorway-contract";
import {nbColorwayVarKeys} from "../colorway/colorway-contract";
import type {ColorwayMeta} from "../colorway/colorway-store";
import {NB_UI_VERSION} from "../version";
import {NB_COMPONENT_CONTRACTS, isComponentKey, nbComponentKeys} from "./contracts";
import {satisfiesRange} from "./semver-range";
import type {NbThemeManifest, NbThemeModule} from "./theme-manifest";
import {nbDesignTokens} from "./tokens";

/**
 * 主题装载器。
 *
 * 全部校验都是「**拒绝 + 明确报错**」，一条都不静默降级。理由是市场场景：
 * 写主题的人和改库的人不是同一个人，一个半装成功的主题在用户眼里就是产品的 bug，
 * 而且没有任何线索指回主题。宁可装不上并说清哪一条不满足。
 *
 * 装载 ≠ 激活。`installTheme` 只做登记（注入 fallback、收下配色与组件实现），
 * 哪一套当前生效由 `./theme-store.ts` 决定——市场形态下「装了 N 套、激活 1 套」是常态。
 */

export type NbThemeInstallReason =
    /** hostVersion 与当前 nb-ui 版本不匹配，或范围写法不受支持 */
    | "host-version"
    /** declares 里有一项没写 fallback */
    | "declaration-missing-fallback"
    /** declares 重复声明了配色契约或设计 token 已有的变量 */
    | "declaration-collides"
    /** overrides 里有不在契约登记表中的组件 key */
    | "unknown-component"
    /** overrides 的契约 id 与登记表的版本不符 */
    | "contract-mismatch"
    /** manifest 与运行期入口对不上：声明了覆盖却没给实现，或给了实现却没声明 */
    | "override-mismatch"
    /** 已经装过同 id 的主题 */
    | "duplicate-id";

export class NbThemeInstallError extends Error {
    readonly themeId: string;
    readonly reason: NbThemeInstallReason;

    constructor(themeId: string, reason: NbThemeInstallReason, message: string) {
        super(`主题 "${themeId}" 装载失败（${reason}）：${message}`);
        this.name = "NbThemeInstallError";
        this.themeId = themeId;
        this.reason = reason;
    }
}

export type InstalledTheme = {
    manifest: NbThemeManifest;
    components: Record<string, Component>;
    colorways: Record<string, NbColorwayVars>;
    colorwayMeta: Record<string, ColorwayMeta>;
};

const installed = new Map<string, InstalledTheme>();

/** fallback 兜底层的 <style> 元素 id。所有已装主题的 declares 合并写在这一个元素里。 */
const FALLBACK_STYLE_ID = "nb-theme-var-fallbacks";

/** 已被占用的变量名：配色契约 + 设计 token。主题不能重复声明它们。 */
function reservedVarNames(): Set<string> {
    return new Set<string>([...(nbColorwayVarKeys as readonly string[]), ...(nbDesignTokens as readonly string[])]);
}

function validate(module: NbThemeModule): void {
    const {manifest} = module;
    const id = manifest.id;

    if (installed.has(id)) {
        throw new NbThemeInstallError(id, "duplicate-id", "同名主题已经装过，请先卸载");
    }

    // ① 宿主版本
    let hostOk: boolean;
    try {
        hostOk = satisfiesRange(NB_UI_VERSION, manifest.hostVersion);
    } catch (error) {
        throw new NbThemeInstallError(id, "host-version", error instanceof Error ? error.message : String(error));
    }
    if (!hostOk) {
        throw new NbThemeInstallError(
            id,
            "host-version",
            `要求宿主 "${manifest.hostVersion}"，当前 nb-ui 是 ${NB_UI_VERSION}`,
        );
    }

    // ② 变量声明必须自带 fallback，且不得与已有变量重名
    const reserved = reservedVarNames();
    for (const declaration of manifest.declares ?? []) {
        if (typeof declaration.fallback !== "string" || declaration.fallback.trim() === "") {
            throw new NbThemeInstallError(
                id,
                "declaration-missing-fallback",
                `变量 ${declaration.name} 没有 fallback。每个新变量都必须给一个能从配色契约派生的兜底值，` +
                    `否则换一套配色就会塌`,
            );
        }
        if (reserved.has(declaration.name)) {
            throw new NbThemeInstallError(
                id,
                "declaration-collides",
                `变量 ${declaration.name} 已经在配色契约或设计 token 里，主题只能给它新的取值，不能重新声明`,
            );
        }
    }

    // ③④ 组件覆盖：key 必须在登记表里，契约版本必须一致
    const overrides = manifest.overrides ?? {};
    for (const [key, contractId] of Object.entries(overrides)) {
        if (!isComponentKey(key)) {
            throw new NbThemeInstallError(
                id,
                "unknown-component",
                `组件 "${key}" 不在可覆盖登记表里。当前允许覆盖的是：${nbComponentKeys.join("、") || "（无）"}`,
            );
        }
        const expected = NB_COMPONENT_CONTRACTS[key];
        if (contractId !== expected) {
            throw new NbThemeInstallError(
                id,
                "contract-mismatch",
                `组件 "${key}" 声明的契约是 "${contractId}"，宿主当前是 "${expected}"。` +
                    `契约版本变了意味着 props / emits / 键盘行为变了，主题需要跟着更新`,
            );
        }
    }

    // manifest 与运行期入口必须对得上，否则市场索引到的能力与实际装出来的不是一回事
    const components = module.components ?? {};
    for (const key of Object.keys(overrides)) {
        if (!Object.hasOwn(components, key)) {
            throw new NbThemeInstallError(
                id,
                "override-mismatch",
                `manifest 声明覆盖了 "${key}"，但入口没有提供对应实现`,
            );
        }
    }
    for (const key of Object.keys(components)) {
        if (!Object.hasOwn(overrides, key)) {
            throw new NbThemeInstallError(
                id,
                "override-mismatch",
                `入口提供了 "${key}" 的实现，但 manifest 没有声明。manifest 是市场唯一能读到的东西，漏声明等于隐藏能力`,
            );
        }
    }
}

/**
 * 把所有已装主题的变量声明重新写进兜底层。
 *
 * 选择器用 `:root`（0,1,0），主题自己的取值用 `:root[data-nb-theme="x"]`（0,2,0），
 * 靠特异性分胜负，与两者的引入顺序无关。
 */
function syncFallbackStyles(): void {
    if (typeof document === "undefined") {
        return;
    }

    const declarations: string[] = [];
    for (const theme of installed.values()) {
        for (const declaration of theme.manifest.declares ?? []) {
            declarations.push(`    ${declaration.name}: ${declaration.fallback};`);
        }
    }

    let element = document.getElementById(FALLBACK_STYLE_ID);
    if (declarations.length === 0) {
        element?.remove();
        return;
    }
    if (element === null) {
        element = document.createElement("style");
        element.id = FALLBACK_STYLE_ID;
        document.head.append(element);
    }
    element.textContent = `:root {\n${declarations.join("\n")}\n}\n`;
}

/**
 * 装载一个主题包。
 *
 * @throws {NbThemeInstallError} 任意一条校验不过时抛出，不会半装
 */
export function installTheme(module: NbThemeModule): InstalledTheme {
    validate(module);

    const entry: InstalledTheme = {
        manifest: module.manifest,
        components: {...(module.components ?? {})},
        colorways: {...(module.colorways ?? {})},
        colorwayMeta: {...(module.colorwayMeta ?? {})},
    };
    installed.set(module.manifest.id, entry);
    syncFallbackStyles();
    return entry;
}

export function uninstallTheme(id: string): boolean {
    const removed = installed.delete(id);
    if (removed) {
        syncFallbackStyles();
    }
    return removed;
}

export function getInstalledTheme(id: string): InstalledTheme | undefined {
    return installed.get(id);
}

/** 按装载顺序返回。主题选择器直接遍历它，不必再维护一份名单。 */
export function getInstalledThemes(): InstalledTheme[] {
    return [...installed.values()];
}

export function isThemeInstalled(id: string): boolean {
    return installed.has(id);
}

/** 清空登记表。给测试用，产品代码不该调用。 */
export function resetInstalledThemes(): void {
    installed.clear();
    syncFallbackStyles();
}
