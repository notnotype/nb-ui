import {ref} from "vue";

/**
 * 主题（theme）会话。与配色（colorway）会话是两条独立的轴：
 * 配色管颜色，主题管形状 / 节奏 / 装饰 / 角色映射，任意组合都应该成立。
 *
 * 模块层单例：所有页面共享同一个主题状态，否则跨页切换会丢。
 *
 * TODO(批 3)：这张 meta 表现在是手写的，主题包落地后改成从各包的 manifest 派生，
 * 这个 composable 退化成主题登记表的一层薄壳。
 */
export type NbThemeId = "editorial" | "macos" | "quiet" | "terminal" | "aurora";

export const themeMeta: Record<NbThemeId, {label: string; tagline: string; note: string}> = {
    editorial: {
        label: "Editorial",
        tagline: "编辑室",
        note: "纸感、克制。靠边框和底色分层，几乎不用阴影。小圆角 4px，控制区 13px。",
    },
    macos: {
        label: "macOS",
        tagline: "透明玻璃",
        note: "分层通透：窗体底纹透出来，侧栏比内容区更透，浮层最透；控件反而是实心的。密度高。",
    },
    quiet: {
        label: "Quiet",
        tagline: "低 chrome",
        note: "界面退场。按钮默认无边框无底色，hover 才显形；大留白，正文 14px、行高 1.6。",
    },
    terminal: {
        label: "Terminal",
        tagline: "高密度 IDE",
        note: "信息密度优先。近乎直角 3px，纯边框分层，无阴影几乎无动效，UI 12px。",
    },
    aurora: {
        label: "Aurora",
        tagline: "现代精致",
        note: "大圆角 8px、不透明的面 + 真正看得见的多层阴影、顶部环境光、双层焦点环。不用磨砂。",
    },
};

export const themeIds = Object.keys(themeMeta) as NbThemeId[];

const STORAGE_KEY = "nb-ui-playground-theme";
const DEFAULT_THEME: NbThemeId = "editorial";

function isThemeId(value: unknown): value is NbThemeId {
    return typeof value === "string" && Object.hasOwn(themeMeta, value);
}

const current = ref<NbThemeId>(DEFAULT_THEME);

function apply(id: NbThemeId): void {
    document.documentElement.dataset.nbTheme = id;
}

function setTheme(id: NbThemeId): void {
    current.value = id;
    if (typeof document === "undefined") {
        return;
    }
    apply(id);
    try {
        localStorage.setItem(STORAGE_KEY, id);
    } catch {
        // 隐私模式下 localStorage 可能抛错；主题切换本身不该因此失败
    }
}

function initTheme(): void {
    let stored: string | null = null;
    try {
        stored = localStorage.getItem(STORAGE_KEY);
    } catch {
        stored = null;
    }
    setTheme(isThemeId(stored) ? stored : DEFAULT_THEME);
}

export function useTheme() {
    return {current, themeIds, themeMeta, setTheme, initTheme};
}
