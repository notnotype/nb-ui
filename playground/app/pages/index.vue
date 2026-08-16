<script setup lang="ts">
import {computed, nextTick, onMounted, reactive, ref, watch} from "vue";
import {Button, Dialog, DialogWindow, Dropdown, FormField, FormGroup, FormNumberInput, FormRow, FormSelect, IconButton, Notification, SearchInput, SegmentedControl} from "../../../src/components";
import {useColorway} from "../composables/useColorway";
import {useTheme} from "../composables/useTheme";

const theme = useTheme();
const colorway = useColorway();

const READOUT = [
    {key: "--radius-control", label: "控件圆角"},
    {key: "--radius-panel", label: "面板圆角"},
    {key: "--control-h-md", label: "控件高"},
    {key: "--text-sm", label: "正文字号"},
    {key: "--border-w", label: "描边"},
    {key: "--leading-ui", label: "行高"},
    {key: "--tracking-ui", label: "字距"},
] as const;

const readout = ref<{label: string; value: string}[]>([]);
const surfaceRaise = ref("");
const elevationRaised = ref("");
const fontUi = ref("");
const surfaceBlur = ref("");
const refraction = ref("");

type DebugLens = "none" | "soft" | "strong";

const debugBlur = ref(8);
const debugTint = ref(14);
const debugBrightness = ref(0.72);
const debugLens = ref<DebugLens>("none");
const debugLensOptions = [
    {label: "关闭 · 对齐基线", value: "none"},
    {label: "弱档 · nbook-lens-sm", value: "soft"},
    {label: "强档 · nbook-lens", value: "strong"},
];
const debugDirty = ref(false);

function clampDebugValue(value: number | null, min: number, max: number, fallback: number): number {
    if (value === null || !Number.isFinite(value)) {
        return fallback;
    }
    return Math.min(Math.max(value, min), max);
}

function updateDebugBlur(value: number | null): void {
    debugBlur.value = clampDebugValue(value, 0, 16, 8);
    applyDebugValues();
}

function updateDebugTint(value: number | null): void {
    debugTint.value = clampDebugValue(value, 0, 30, 14);
    applyDebugValues();
}

function updateDebugBrightness(value: number | null): void {
    debugBrightness.value = clampDebugValue(value, 0.6, 1.3, 0.72);
    applyDebugValues();
}

function updateDebugLens(value: string): void {
    debugLens.value = value === "soft" || value === "strong" ? value : "none";
    applyDebugValues();
}

const debugLensSuffix = computed(() => {
    if (debugLens.value === "soft") {
        return ' url("#nbook-lens-sm")';
    }
    if (debugLens.value === "strong") {
        return ' url("#nbook-lens")';
    }
    return "";
});
const debugFilterValue = computed(
    () => `blur(${debugBlur.value}px) saturate(190%) brightness(${debugBrightness.value.toFixed(2)})${debugLensSuffix.value}`,
);
const debugSurfaceValue = computed(() => `color-mix(in srgb, var(--bg-sidebar) ${debugTint.value}%, transparent)`);

function resetDebugControls(): void {
    const appearance = typeof document !== "undefined" ? document.documentElement.dataset.nbAppearance : undefined;
    debugBlur.value = 8;
    debugTint.value = 14;
    debugBrightness.value = appearance === "light" ? 1.14 : 0.72;
    debugLens.value = "none";
}

function applyDebugValues(): void {
    if (typeof document === "undefined" || theme.current.value !== "nbook") {
        return;
    }
    document.documentElement.style.setProperty("--overlay-blur", debugFilterValue.value);
    document.documentElement.style.setProperty("--overlay-surface", debugSurfaceValue.value);
    debugDirty.value = true;
}

function resetDebugValues(): void {
    if (typeof document !== "undefined") {
        document.documentElement.style.removeProperty("--overlay-blur");
        document.documentElement.style.removeProperty("--overlay-surface");
    }
    resetDebugControls();
    debugDirty.value = false;
}

function refreshReadout(): void {
    const cs = getComputedStyle(document.documentElement);
    readout.value = READOUT.map((item) => ({label: item.label, value: cs.getPropertyValue(item.key).trim() || "—"}));
    surfaceRaise.value = cs.getPropertyValue("--surface-raise").trim();
    elevationRaised.value = cs.getPropertyValue("--elevation-raised").trim();
    surfaceBlur.value = cs.getPropertyValue("--glass-blur").trim();
    refraction.value = cs.getPropertyValue("--glass-lens").trim();
    fontUi.value = (cs.getPropertyValue("--font-ui").split(",")[0] ?? "").replaceAll('"', "").trim();
}

type MatrixKey = "macos-light" | "macos-dark" | "nbook-light" | "nbook-dark";
const matrixItems: {key: MatrixKey; theme: "macos" | "nbook"; colorway: MatrixKey; appearance: "light" | "dark"; label: string; tone: string}[] = [
    {key: "macos-light", theme: "macos", colorway: "macos-light", appearance: "light", label: "macOS", tone: "亮色"},
    {key: "macos-dark", theme: "macos", colorway: "macos-dark", appearance: "dark", label: "macOS", tone: "暗色"},
    {key: "nbook-light", theme: "nbook", colorway: "nbook-light", appearance: "light", label: "NeuroBook", tone: "昼"},
    {key: "nbook-dark", theme: "nbook", colorway: "nbook-dark", appearance: "dark", label: "NeuroBook", tone: "夜"},
];

const matrixRefs = ref<Record<string, HTMLElement | null>>({});
const matrixSearch = reactive<Record<MatrixKey, string>>({
    "macos-light": "章节",
    "macos-dark": "章节",
    "nbook-light": "章节",
    "nbook-dark": "章节",
});
const matrixNumber = reactive<Record<MatrixKey, number | null>>({
    "macos-light": 8,
    "macos-dark": 8,
    "nbook-light": 8,
    "nbook-dark": 8,
});
const matrixFormat = reactive<Record<MatrixKey, string>>({
    "macos-light": "markdown",
    "macos-dark": "markdown",
    "nbook-light": "markdown",
    "nbook-dark": "markdown",
});
const matrixMenuSelection = reactive<Record<MatrixKey, string>>({
    "macos-light": "",
    "macos-dark": "",
    "nbook-light": "",
    "nbook-dark": "",
});
const matrixSegment = reactive<Record<MatrixKey, string>>({
    "macos-light": "编辑",
    "macos-dark": "编辑",
    "nbook-light": "编辑",
    "nbook-dark": "编辑",
});
const matrixStandardOpen = reactive<Record<MatrixKey, boolean>>({
    "macos-light": false,
    "macos-dark": false,
    "nbook-light": false,
    "nbook-dark": false,
});
const matrixAlertOpen = reactive<Record<MatrixKey, boolean>>({
    "macos-light": false,
    "macos-dark": false,
    "nbook-light": false,
    "nbook-dark": false,
});
const matrixNoticeOpen = reactive<Record<MatrixKey, boolean>>({
    "macos-light": true,
    "macos-dark": true,
    "nbook-light": true,
    "nbook-dark": true,
});
const matrixWindowOpen = reactive<Record<MatrixKey, boolean>>({
    "macos-light": false,
    "macos-dark": false,
    "nbook-light": false,
    "nbook-dark": false,
});

const formatOptions = [
    {label: "Markdown（.md）", value: "markdown"},
    {label: "纯文本（.txt）", value: "text"},
    {label: "Word 文档（.docx）", value: "docx"},
    {label: "EPUB 电子书", value: "epub"},
];
const menuItems = [
    {label: "复制链接", value: "copy", iconClass: "i-lucide-link"},
    {label: "导出文件", value: "export", iconClass: "i-lucide-download"},
    {label: "删除章节", value: "delete", iconClass: "i-lucide-trash-2", tone: "danger" as const},
];
function selectMatrixMenu(key: MatrixKey, value: string): void {
    matrixMenuSelection[key] = value;
}
const matrixCapturing = ref(false);

function registerMatrixRef(key: MatrixKey, element: unknown): void {
    matrixRefs.value[key] = element instanceof HTMLElement ? element : null;
}

/**
 * 主题 store 只能给整个 document 写变量。矩阵在挂载时依次读取四套真实主题/配色的
 * computed custom properties，复制到各卡片，仍使用同一批公共组件，不伪造第二套 CSS。
 */
async function captureMatrixVariables(): Promise<void> {
    if (typeof document === "undefined") {
        return;
    }
    matrixCapturing.value = true;
    const savedTheme = theme.current.value;
    const savedColorway = colorway.current.value;
    const root = document.documentElement;
    const savedBlur = root.style.getPropertyValue("--overlay-blur");
    const savedSurface = root.style.getPropertyValue("--overlay-surface");
    const savedDirty = debugDirty.value;
    root.style.removeProperty("--overlay-blur");
    root.style.removeProperty("--overlay-surface");

    for (const item of matrixItems) {
        theme.setTheme(item.theme);
        colorway.setColorway(item.colorway);
        await nextTick();
        const target = matrixRefs.value[item.key];
        if (!target) {
            continue;
        }
        const styles = getComputedStyle(root);
        target.dataset.nbTheme = item.theme;
        target.dataset.nbAppearance = item.appearance;
        target.style.colorScheme = item.appearance;
        for (let index = 0; index < styles.length; index += 1) {
            const property = styles.item(index);
            if (property.startsWith("--")) {
                target.style.setProperty(property, styles.getPropertyValue(property));
            }
        }
    }

    theme.setTheme(savedTheme);
    colorway.setColorway(savedColorway);
    if (savedBlur) {
        root.style.setProperty("--overlay-blur", savedBlur);
    }
    if (savedSurface) {
        root.style.setProperty("--overlay-surface", savedSurface);
    }
    debugDirty.value = savedDirty;
    matrixCapturing.value = false;
}

onMounted(() => {
    resetDebugControls();
    void nextTick(async () => {
        refreshReadout();
        await captureMatrixVariables();
        refreshReadout();
    });
});

watch([theme.current, colorway.current], () => {
    if (matrixCapturing.value) {
        return;
    }
    resetDebugValues();
    void nextTick(refreshReadout);
});
</script>

<template>
    <main class="sc-root min-h-full px-4 py-6">
        <div class="sc-page-shell mx-auto max-w-6xl">
            <div class="sc-page-content">
                <!-- ── 当前主题说明 ──────────────────────────────────────────── -->
                <section class="flex flex-col gap-3">
                    <div class="flex flex-wrap items-baseline gap-3">
                        <h1 class="sc-display">{{ theme.active.value?.manifest.name ?? "未装主题" }}</h1>
                        <span class="sc-secondary">{{ theme.active.value?.manifest.tagline }}</span>
                        <span class="sc-muted">
                            · 配色 {{ colorway.colorwayMeta[colorway.current.value]?.label ?? colorway.current.value }}
                        </span>
                    </div>
                    <p class="sc-secondary max-w-3xl">
                        {{ theme.active.value?.manifest.description ?? "一个主题都没装是受支持的状态：界面能用，只是没有设计感。" }}
                    </p>

                    <div class="flex flex-wrap items-center gap-2">
                        <span v-for="item in readout" :key="item.label" class="sc-kbd">
                            {{ item.label }} {{ item.value }}
                        </span>
                        <span class="sc-kbd">字体 {{ fontUi }}</span>
                        <span class="sc-kbd">玻璃 {{ surfaceBlur === "none" ? "无" : surfaceBlur }}</span>
                        <span class="sc-kbd">边缘折射 {{ refraction === "none" ? "无" : "有" }}</span>
                        <span class="sc-kbd">控件渐变 {{ surfaceRaise === "none" ? "无" : "有" }}</span>
                        <span class="sc-kbd">控件阴影 {{ elevationRaised === "none" ? "无" : "有" }}</span>
                    </div>
                </section>


            <section class="flex flex-col gap-3" aria-labelledby="matrix-title">
                <div>
                    <h2 id="matrix-title" class="sc-title sc-secondary">① 真实组件对照矩阵</h2>
                    <p class="sc-muted mt-1 max-w-3xl">同一套公共组件合同，分别读取 macOS / NeuroBook 的亮暗主题基线。控件高、设置组、搜索框、菜单、浮层与对话框都是真实组件。</p>
                </div>

                <div class="grid gap-4 xl:grid-cols-2">
                    <article
                        v-for="item in matrixItems"
                        :id="`matrix-${item.key}`"
                        :key="item.key"
                        :ref="(element) => registerMatrixRef(item.key, element)"
                        class="flex min-w-0 flex-col overflow-hidden rounded-[var(--radius-window)] border border-[var(--border-color)] bg-[var(--bg-panel)] font-[var(--font-ui)] text-[var(--text-main)] shadow-[var(--elevation-panel)]"
                        :data-matrix-theme="item.key"
                    >
                        <header class="flex items-center justify-between gap-3 border-b border-[var(--divider)] px-4 py-3">
                            <div class="min-w-0">
                                <h3 class="truncate text-[var(--text-md)] font-semibold">{{ item.label }} · {{ item.tone }}</h3>
                                <p class="text-xs text-[var(--text-muted)]">{{ item.theme }} / {{ item.colorway }}</p>
                            </div>
                            <span class="rounded-[var(--radius-pill)] border border-[var(--border-color)] px-2 py-1 text-xs text-[var(--text-secondary)]">真实基线</span>
                        </header>

                        <div class="flex min-w-0 flex-1 flex-col gap-4 p-4">
                            <div class="flex min-w-0 flex-wrap items-center gap-2">
                                <Button size="sm" variant="primary">小 24/28</Button>
                                <Button>中 30/34</Button>
                                <Button variant="secondary">默认 md</Button>
                                <IconButton title="添加">
                                    <span class="i-lucide-plus h-4 w-4"></span>
                                </IconButton>
                            </div>

                            <SegmentedControl
                                v-model="matrixSegment[item.key]"
                                :options="[
                                    {label: '编辑', value: '编辑'},
                                    {label: '预览', value: '预览'},
                                    {label: '历史', value: '历史'},
                                ]"
                                aria-label="视图"
                            />

                            <FormGroup legend="设置" description="FormGroup / FormRow / SearchInput">
                                <FormRow label="搜索" description="原生 search + pill" :for="`matrix-search-${item.key}`">
                                    <SearchInput :id="`matrix-search-${item.key}`" v-model="matrixSearch[item.key]" placeholder="搜索章节" />
                                </FormRow>
                                <FormRow label="字数" description="Reka NumberField" :for="`matrix-number-${item.key}`">
                                    <FormNumberInput :id="`matrix-number-${item.key}`" v-model="matrixNumber[item.key]" :min="0" :max="99" />
                                </FormRow>
                            </FormGroup>

                            <div class="grid min-w-0 gap-3 sm:grid-cols-2">
                                <FormSelect
                                    :id="`matrix-format-${item.key}`"
                                    v-model="matrixFormat[item.key]"
                                    :options="formatOptions"
                                    aria-label="导出格式"
                                />
                                <Dropdown :items="menuItems" root-class="relative w-full" compact @select="(value) => selectMatrixMenu(item.key, value)">
                                    <Button variant="secondary" class="w-full justify-between">
                                        <span>菜单 · {{ matrixMenuSelection[item.key] || "选择" }}</span>
                                        <span class="i-lucide-chevron-down h-4 w-4"></span>
                                    </Button>
                                </Dropdown>
                            </div>

                            <div class="nb-ui-popover-surface nb-ui-surface-rim min-h-32 overflow-hidden p-4" data-material-probe="large">
                                <div class="flex h-full min-h-24 flex-col justify-between gap-3">
                                    <div>
                                        <p class="text-xs uppercase tracking-[0.12em] text-[var(--text-muted)]">large material probe</p>
                                        <p class="mt-2 text-sm text-[var(--text-secondary)]">大容器显式消费 rim；小菜单保持独立的 menu surface。</p>
                                    </div>
                                    <div class="flex flex-wrap gap-2 text-xs text-[var(--text-muted)]">
                                        <span>blur {{ item.theme === "nbook" ? "8px" : "theme" }}</span>
                                        <span>·</span>
                                        <span>rim modifier</span>
                                    </div>
                                </div>
                            </div>

                            <Notification
                                v-if="matrixNoticeOpen[item.key]"
                                tone="info"
                                title="已保存"
                                message="通知消费独立的 20px radius 与主题 elevation。"
                                dismissible
                                @dismiss="matrixNoticeOpen[item.key] = false"
                            />

                            <div class="flex flex-wrap gap-2">
                                <Button variant="secondary" @click="matrixStandardOpen[item.key] = true">打开 standard</Button>
                                <Button variant="danger" @click="matrixAlertOpen[item.key] = true">打开 alert</Button>
                                <Button variant="ghost" @click="matrixWindowOpen[item.key] = true">打开窗口</Button>
                            </div>

                            <Dialog
                                v-model="matrixStandardOpen[item.key]"
                                presentation="standard"
                                title="编辑章节"
                                size="md"
                                show-cancel
                                :teleport-target="false"
                            >
                                <p>standard 用于设置和表单，按钮右对齐，面板消费 --radius-dialog。</p>
                            </Dialog>
                            <Dialog
                                v-model="matrixAlertOpen[item.key]"
                                presentation="alert"
                                title="删除章节？"
                                size="sm"
                                show-cancel
                                confirm-label="删除"
                                :teleport-target="false"
                            >
                                <p>短确认使用 alertdialog、等宽按钮和取消优先焦点。</p>
                            </Dialog>
                            <DialogWindow v-model="matrixWindowOpen[item.key]" title="章节工具" :width="360">
                                <p>DialogWindow 使用 --radius-window、toolbar surface 与 32px 标题栏。</p>
                            </DialogWindow>
                        </div>
                    </article>
                </div>
            </section>

            <section class="flex flex-col gap-3" aria-labelledby="matrix-notes-title">
                <h2 id="matrix-notes-title" class="sc-title sc-secondary">② 材料与语义检查点</h2>
                <div class="grid gap-4 md:grid-cols-3">
                    <div class="sc-panel">
                        <div class="sc-panel__head"><span class="sc-title">小浮层</span></div>
                        <div class="sc-panel__body text-sm text-[var(--text-secondary)]">nbook 菜单 / select 只消费 8px 纯 blur，不挂 rim、不挂面渐变。</div>
                    </div>
                    <div class="sc-panel">
                        <div class="sc-panel__head"><span class="sc-title">大容器</span></div>
                        <div class="sc-panel__body text-sm text-[var(--text-secondary)]">matrix 内的 400px 级卡片面消费显式 <code>nb-ui-surface-rim</code>。</div>
                    </div>
                    <div class="sc-panel">
                        <div class="sc-panel__head"><span class="sc-title">平台边界</span></div>
                        <div class="sc-panel__body text-sm text-[var(--text-secondary)]">Dock、壁纸和菜单栏只作场景参照，不进入公共组件 API。</div>
                    </div>
                </div>
            </section>
            </div>
            <aside
                v-if="theme.current.value === 'nbook'"
                class="sc-debug-rail"
                aria-label="NeuroBook 主题变量调节"
            >
                <section
                    class="sc-debug-panel"
                    data-theme-debug-panel
                    aria-labelledby="theme-debug-title"
                >
                    <div class="sc-debug-panel__head">
                        <div>
                            <p class="sc-debug-panel__eyebrow">LIVE TUNING / NBOOK</p>
                            <h2 id="theme-debug-title" class="sc-debug-panel__title">变量调节</h2>
                        </div>
                        <span class="sc-debug-panel__status" :data-active="debugDirty">
                            {{ debugDirty ? "临时覆盖" : "主题默认" }}
                        </span>
                    </div>
                    <p class="sc-debug-panel__hint">
                        右侧固定显示，改动立即作用到下面的真实浮层。只改当前页面，不写回主题文件。
                    </p>

                    <div class="sc-debug-panel__controls">
                        <FormField label="浮层模糊 · --overlay-blur" description="0–16px；影响真实浮层">
                            <FormNumberInput
                                :model-value="debugBlur"
                                :min="0"
                                :max="16"
                                :step="1"
                                aria-label="浮层模糊半径"
                                data-debug-blur
                                @update:model-value="updateDebugBlur"
                            />
                        </FormField>

                        <FormField label="面色透明度 · --overlay-surface" description="0–30%；只调浮层底色">
                            <FormNumberInput
                                :model-value="debugTint"
                                :min="0"
                                :max="30"
                                :step="1"
                                aria-label="浮层面色透明度"
                                data-debug-tint
                                @update:model-value="updateDebugTint"
                            />
                        </FormField>

                        <FormField label="亮度 · brightness()" description="0.60–1.30；昼夜配方方向相反">
                            <FormNumberInput
                                :model-value="debugBrightness"
                                :min="0.6"
                                :max="1.3"
                                :step="0.01"
                                aria-label="浮层 brightness"
                                data-debug-brightness
                                @update:model-value="updateDebugBrightness"
                            />
                        </FormField>

                        <FormField label="边缘折射 · url(#nbook-lens)" description="默认关闭，用来复现背景采样错位">
                            <FormSelect
                                id="debug-lens"
                                :model-value="debugLens"
                                :options="debugLensOptions"
                                aria-label="浮层边缘折射"
                                @update:model-value="updateDebugLens"
                            />
                        </FormField>
                    </div>

                    <div class="sc-debug-panel__readout">
                        <span class="sc-debug-panel__eyebrow">当前声明</span>
                        <code>{{ debugFilterValue }}</code>
                        <code>{{ debugSurfaceValue }}</code>
                    </div>

                    <div class="sc-debug-panel__foot">
                        <Button variant="ghost" size="sm" @click="resetDebugValues">恢复主题默认</Button>
                        <span>仅影响本页</span>
                    </div>
                </section>
            </aside>
        </div>
    </main>
</template>
