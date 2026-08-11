import type {NbThemeManifest} from "../../src/theme/theme-manifest";

/**
 * quiet 的意义在于证明**角色映射**这一层不可缺：按钮完全透明、面板不描边、
 * 分隔只留一条极淡的线——全部只是变量取值，没有改任何一个组件。
 * 没有角色映射层，「低 chrome」只能靠改组件来表达。
 */
export const manifest: NbThemeManifest = {
    id: "quiet",
    name: "Quiet",
    tagline: "低 chrome",
    description: "界面退场。按钮默认无边框无底色，hover 才显形；大留白，正文 14px、行高 1.6。",
    version: "1.0.0",
    author: "nb-ui",
    hostVersion: "^0.2.0",
};
