import type {NbThemeManifest} from "../../src/theme/theme-manifest";

/**
 * terminal 把密度这一维推到另一端：控件高 26px（editorial 是 32px）、UI 12px、动效基本为零。
 * 与 quiet 一样零新增变量，证明「密度」不需要组件改造，只是 token 取值。
 */
export const manifest: NbThemeManifest = {
    id: "terminal",
    name: "Terminal",
    tagline: "高密度 IDE",
    description: "信息密度优先。近乎直角 3px，纯边框分层，无阴影几乎无动效，UI 12px。",
    version: "1.0.0",
    author: "nb-ui",
    hostVersion: "^0.2.0",
};
