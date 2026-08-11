<script setup lang="ts">
import {onMounted} from "vue";
import {useColorway} from "./composables/useColorway";
import {useTheme} from "./composables/useTheme";

const colorway = useColorway();
const theme = useTheme();

onMounted(() => {
    colorway.initColorway();
    theme.initTheme();
});

const navItems = [
    {to: "/", label: "主题对照"},
    {to: "/components", label: "组件画廊"},
    {to: "/manual-import", label: "手动导入"},
];

/**
 * Liquid Glass 的边缘折射（lensing）位移图。
 *
 * Apple 的 Liquid Glass 与旧式 vibrancy 的**根本区别**就在这里：旧材料只是把背景均匀散焦，
 * Liquid Glass 会在边缘把背景**弯曲、挤压**，靠折射而不是靠白边来表达轮廓。
 * 只做 `blur + 白色半透明` 得到的是 2013 年式 frosted glass，不是 Liquid Glass。
 *
 * 做法：feDisplacementMap 按位移图的 R 通道移 x、G 通道移 y（128 = 不动）。
 * 这张图中间留 128、四边推到 0/255，位移因此**只集中在边缘**，正是玻璃的 rim lensing。
 * 两个渐变分别只画红、只画绿，再用 screen 合成——screen 对 0 是恒等，所以能干净地
 * 把 R 与 G 装进同一张图而互不污染。
 *
 * 兼容性写在明处：`backdrop-filter: url(#...)` **只有 Chromium 支持**，Safari / Firefox 都不支持
 * （WebKit bug 245510 长期未解）。所以它在 showcase.css 里是 @supports 渐进增强，
 * 关掉时退回纯 CSS 的镜面高光，不是必需项。
 */
const LENS_MAP_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" preserveAspectRatio="none">
<defs>
<linearGradient id="x" x1="0" y1="0" x2="1" y2="0">
<stop offset="0" stop-color="#ff0000"/><stop offset="0.18" stop-color="#800000"/>
<stop offset="0.82" stop-color="#800000"/><stop offset="1" stop-color="#000000"/>
</linearGradient>
<linearGradient id="y" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#00ff00"/><stop offset="0.18" stop-color="#008000"/>
<stop offset="0.82" stop-color="#008000"/><stop offset="1" stop-color="#000000"/>
</linearGradient>
</defs>
<rect width="240" height="240" fill="url(#x)"/>
<rect width="240" height="240" fill="url(#y)" style="mix-blend-mode:screen"/>
</svg>`;

const lensMapHref = `data:image/svg+xml;utf8,${encodeURIComponent(LENS_MAP_SVG)}`;
</script>

<template>
    <!--
        外壳刻意固定尺寸、不消费任何主题变量，也不消费任何 nb-ui 组件：
        · 不吃主题变量 —— 切主题时外壳保持不动，才能把变化都归因到内容区
        · 不吃 nb-ui 组件 —— 阶段 2/3 要逐批重写它们，外壳不能跟着一起坏
        只允许消费配色的颜色变量，这样切配色时外壳仍然跟着走。
    -->
    <div class="flex min-h-screen flex-col bg-[var(--bg-main)] text-[var(--text-main)]">
        <header
            class="sticky top-0 z-40 flex flex-wrap items-center gap-x-6 gap-y-2 border-b px-4 py-2"
            style="border-color: var(--border-color); background: var(--bg-panel); font-size: 13px; font-family: system-ui, sans-serif"
        >
            <div class="flex items-center gap-2">
                <span class="i-lucide-shapes h-4 w-4" style="color: var(--accent-main)"></span>
                <span style="font-weight: 600">nb-ui 设计实验室</span>
            </div>

            <nav class="flex items-center gap-1">
                <NuxtLink
                    v-for="item in navItems"
                    :key="item.to"
                    :to="item.to"
                    class="rounded px-2 py-1"
                    active-class="nb-lab-nav-active"
                    style="color: var(--text-secondary)"
                >
                    {{ item.label }}
                </NuxtLink>
            </nav>

            <div class="ml-auto flex flex-wrap items-center gap-x-5 gap-y-2">
                <!-- 主题轴 -->
                <div data-nb-theme-switcher class="flex items-center gap-1">
                    <span class="pr-1" style="color: var(--text-muted); font-size: 11px">主题</span>
                    <button
                        v-for="id in theme.themeIds"
                        :key="id"
                        type="button"
                        class="cursor-pointer rounded px-2 py-1"
                        :style="{
                            background: theme.current.value === id ? 'var(--accent-bg)' : 'transparent',
                            color: theme.current.value === id ? 'var(--accent-main)' : 'var(--text-secondary)',
                            fontWeight: theme.current.value === id ? 600 : 400,
                        }"
                        :aria-pressed="theme.current.value === id"
                        :title="theme.themeMeta[id].note"
                        @click="theme.setTheme(id)"
                    >
                        {{ theme.themeMeta[id].label }}
                    </button>
                </div>

                <!-- 配色轴 -->
                <div data-nb-colorway-switcher class="flex items-center gap-1">
                    <span class="pr-1" style="color: var(--text-muted); font-size: 11px">配色</span>
                    <button
                        v-for="id in colorway.colorwayIds"
                        :key="id"
                        type="button"
                        class="cursor-pointer rounded px-2 py-1"
                        :style="{
                            background: colorway.current.value === id ? 'var(--accent-bg)' : 'transparent',
                            color: colorway.current.value === id ? 'var(--accent-main)' : 'var(--text-secondary)',
                            fontWeight: colorway.current.value === id ? 600 : 400,
                        }"
                        :aria-pressed="colorway.current.value === id"
                        @click="colorway.setColorway(id)"
                    >
                        {{ colorway.colorwayMeta[id].label }}
                    </button>
                </div>
            </div>
        </header>

        <NuxtPage class="flex-1" />
        <NotificationViewport />

        <!--
            折射滤镜本体。放在外壳里是因为它是**资源**不是样式：主题层只决定「用不用」
            （--glass-refraction 是 url(#nb-lens) 还是 none），滤镜定义本身对所有主题共享。
            两档强度对应容器尺寸——Apple 的规则是大块玻璃折射更明显。
        -->
        <svg width="0" height="0" aria-hidden="true" focusable="false" style="position: absolute">
            <filter id="nb-lens" color-interpolation-filters="sRGB" x="0" y="0" width="100%" height="100%">
                <feImage :href="lensMapHref" preserveAspectRatio="none" x="0" y="0" width="100%" height="100%" result="map" />
                <feDisplacementMap in="SourceGraphic" in2="map" scale="26" xChannelSelector="R" yChannelSelector="G" />
            </filter>
            <filter id="nb-lens-sm" color-interpolation-filters="sRGB" x="0" y="0" width="100%" height="100%">
                <feImage :href="lensMapHref" preserveAspectRatio="none" x="0" y="0" width="100%" height="100%" result="map" />
                <feDisplacementMap in="SourceGraphic" in2="map" scale="12" xChannelSelector="R" yChannelSelector="G" />
            </filter>
        </svg>
    </div>
</template>

<style>
.nb-lab-nav-active {
    background: var(--bg-subtle);
    color: var(--text-main) !important;
    font-weight: 600;
}
</style>
