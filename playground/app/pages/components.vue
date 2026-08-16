<script setup lang="ts">
import {ref} from "vue";
import {useNotification} from "../../../src/composables";
import type {ContextMenuItem} from "../../../src/components/feedback/context-menu.types";
import type {TabsItem} from "../../../src/components/controls/Tabs.vue";
import type {TableColumn} from "../../../src/components/display/Table.vue";
import type {BadgeTone} from "../../../src/components/display/Badge.vue";

// 这一页渲染的是**当前尚未重构的 nb-ui 组件**（阶段 1 只换了地基，没动组件）。
// 它对主题切换基本不响应——组件把尺寸刻度硬编码在模板里，这正是阶段 2 要修的问题。
// 留着它是为了有个「改造前」的对照面。
const notification = useNotification();
const dialogOpen = ref(false);
const alertOpen = ref(false);
const windowOpen = ref(false);
const mode = ref("source");
const enabled = ref(true);
const name = ref("nb-ui");
const count = ref<number | null>(3);
const framework = ref<string | null>(null);
const tags = ref<string[]>(["vue", "nuxt"]);
const activeTab = ref("controls");
const page = ref(3);

const menuItems = [
    {label: "复制", value: "copy", iconClass: "i-lucide-copy"},
    {label: "导出", value: "export", iconClass: "i-lucide-download"},
    {label: "已选择", value: "active", active: true, rightIconClass: "i-lucide-check"},
    {label: "", value: "sep", separator: true},
    {label: "删除", value: "delete", iconClass: "i-lucide-trash-2", tone: "danger" as const},
];

const tabItems: TabsItem[] = [
    {value: "controls", label: "控件", iconClass: "i-lucide-sliders-horizontal"},
    {value: "data", label: "数据", count: 4},
    {value: "off", label: "禁用", disabled: true},
];

// 右键菜单演示：含子菜单 / 危险项 / 分隔线
const contextMenuVisible = ref(false);
const contextMenuX = ref(0);
const contextMenuY = ref(0);
const contextItems: ContextMenuItem[] = [
    {label: "打开", iconClass: "i-lucide-folder-open", shortcut: "Enter", action: () => notification.info("打开")},
    {label: "重命名", iconClass: "i-lucide-pencil", action: () => notification.info("重命名")},
    {
        label: "导出为",
        iconClass: "i-lucide-download",
        children: [
            {label: "Markdown", action: () => notification.info("导出 Markdown")},
            {label: "JSON", action: () => notification.info("导出 JSON")},
        ],
    },
    {separator: true},
    {label: "删除", iconClass: "i-lucide-trash-2", tone: "danger", action: () => notification.warning("已删除")},
];

function openContextMenu(event: MouseEvent): void {
    contextMenuX.value = event.clientX;
    contextMenuY.value = event.clientY;
    contextMenuVisible.value = true;
}

// Table 演示数据
type DemoRow = {id: string; name: string; status: string; size: number};
const tableRows: DemoRow[] = [
    {id: "1", name: "chapter-01.md", status: "synced", size: 12},
    {id: "2", name: "chapter-02.md", status: "draft", size: 8},
    {id: "3", name: "outline.md", status: "conflict", size: 3},
];
const tableColumns: TableColumn<DemoRow>[] = [
    {key: "name", label: "文件"},
    {key: "status", label: "状态", width: "110px"},
    {key: "size", label: "KB", width: "70px", align: "right"},
];
const statusTone: Record<string, BadgeTone> = {synced: "success", draft: "warning", conflict: "danger"};
</script>

<template>
    <!--
        铺一层窗体底纹。玻璃需要「背后有东西」才看得见：这一页原本是一片纯色 --bg-main，
        浮层再怎么磨砂也是把纯色糊成纯色，看起来就跟没开一样。
        非玻璃主题下 --window-backdrop 为 none，这一句是惰性的。

        底纹挂在页面上而不是 app.vue 的外壳上：外壳刻意不吃主题变量（见那边的注释），
        切主题时它要保持不动，变化才归因得到内容区。
    -->
    <main
        class="p-6 text-[var(--text-main)]"
        style="background-image: var(--window-backdrop, none); background-attachment: fixed"
    >
        <section class="mx-auto max-w-5xl space-y-6">
            <header>
                <h1 class="text-2xl font-semibold">组件画廊（改造前）</h1>
                <p class="mt-2 text-sm text-[var(--text-secondary)]">
                    当前 nb-ui 的 28 个组件。它们还没有消费设计 token，所以**切换主题时这一页基本不会变**——
                    这正是阶段 2 要解决的问题。主题判断请看
                    <NuxtLink to="/" class="underline">主题对照页</NuxtLink>。
                </p>
            </header>

            <!-- 导航：Tabs + Pagination -->
            <Panel class="space-y-4" padding="sm">
                <Tabs v-model="activeTab" :items="tabItems" aria-label="演示分区" size="sm" />
                <div class="flex items-center gap-3">
                    <Pagination v-model:page="page" :page-count="9" />
                    <span class="text-xs text-[var(--text-muted)]">第 {{ page }} / 9 页</span>
                </div>
            </Panel>

            <div class="grid gap-4 md:grid-cols-2">
                <Panel class="space-y-4" padding="sm">
                    <h2 class="text-base font-medium">Controls</h2>
                    <SegmentedControl v-model="mode" :options="[
                        {label: '源码', value: 'source', iconClass: 'i-lucide-code-2'},
                        {label: '预览', value: 'preview', count: 2},
                        {label: '警告', value: 'warning', tone: 'warning'},
                    ]" />
                    <SwitchField v-model="enabled" label="启用功能" description="继承 llmlint 的轻量开关样式。" />
                    <Dropdown :items="menuItems" @select="notification.info(`选择了 ${$event}`)">
                        <button class="h-9 w-full rounded-md border border-[var(--border-color)] bg-[var(--bg-input)] px-3 text-left text-sm">打开菜单（方向键可导航）</button>
                    </Dropdown>
                    <div class="flex items-center gap-2">
                        <IconButton title="通知" variant="accent" @click="notification.success('操作成功', {title: '通知'})">
                            <span class="i-lucide-bell h-4 w-4"></span>
                        </IconButton>
                        <IconButton title="删除" variant="danger">
                            <span class="i-lucide-trash-2 h-4 w-4"></span>
                        </IconButton>
                        <Tooltip text="hover 延迟显示 / focus 即时显示">
                            <IconButton title="帮助"><span class="i-lucide-circle-help h-4 w-4"></span></IconButton>
                        </Tooltip>
                    </div>
                </Panel>

                <Panel class="space-y-4" padding="sm">
                    <h2 class="text-base font-medium">Form / Dialog</h2>
                    <FormField label="名称">
                        <FormInput v-model="name" />
                    </FormField>
                    <FormField label="框架（Combobox，↑↓/Enter/Esc）">
                        <Combobox v-model="framework" :options="['Vue', 'React', 'Svelte', 'Solid', 'Nuxt']" placeholder="搜索…" />
                    </FormField>
                    <FormField label="标签（TagInput，Enter/逗号添加）">
                        <TagInput v-model="tags" placeholder="输入后回车" />
                    </FormField>
                    <FormField label="数量">
                        <FormNumberInput v-model="count" :min="0" />
                    </FormField>
                    <FormCheckbox v-model="enabled" label="保留启用状态" />
                    <div class="flex flex-wrap gap-2">
                        <Button @click="dialogOpen = true">打开 Dialog</Button>
                        <Button variant="danger" @click="alertOpen = true">打开 Alert</Button>
                        <Button variant="secondary" @click="windowOpen = true">打开浮动窗口</Button>
                    </div>
                </Panel>
            </div>

            <!-- 展示原语 -->
            <Panel class="space-y-4" padding="sm">
                <h2 class="text-base font-medium">Display</h2>
                <div class="flex flex-wrap items-center gap-2">
                    <Badge>默认</Badge>
                    <Badge tone="accent">进行中</Badge>
                    <Badge tone="success" dot>在线</Badge>
                    <Badge tone="warning" variant="outline">待审核</Badge>
                    <Badge tone="danger" variant="solid">冲突</Badge>
                    <Spinner show-label />
                </div>
                <div class="flex items-center gap-3">
                    <Skeleton shape="circle" />
                    <div class="flex-1 space-y-2">
                        <Skeleton width="40%" />
                        <Skeleton width="70%" />
                    </div>
                </div>
            </Panel>

            <!-- 数据表 + 右键菜单演示 -->
            <Panel padding="none">
                <div class="border-b border-[var(--border-color)] px-4 py-3 text-sm text-[var(--text-secondary)]">在下方表格区域右键打开 ContextMenu（含子菜单 / 危险项）</div>
                <div @contextmenu.prevent="openContextMenu">
                    <Table :columns="tableColumns" :rows="tableRows" row-key="id">
                        <template #cell-status="{value}">
                            <Badge :tone="statusTone[String(value)] ?? 'neutral'" size="sm" dot>{{ value }}</Badge>
                        </template>
                    </Table>
                </div>
            </Panel>

            <Panel padding="none">
                <EmptyState icon-class="i-lucide-search-x" title="没有匹配的结果" description="EmptyState 常与 Table 空态搭配使用。" />
            </Panel>
        </section>

        <Dialog v-model="dialogOpen" presentation="standard" title="组件库 Dialog" show-cancel>
            <p>standard 用于表单与保存；焦点会被困在对话框内，Esc 关闭后归还给触发按钮。</p>
            <FormField label="试试 Tab 循环" class="mt-3">
                <FormInput model-value="" name="trap-demo" />
            </FormField>
        </Dialog>

        <Dialog v-model="alertOpen" presentation="alert" size="sm" title="删除章节？" show-cancel confirm-label="删除">
            <p>删除后本章会移入回收站，仍可在 30 天内恢复。</p>
        </Dialog>

        <DialogWindow v-model="windowOpen" title="非模态浮动窗口" :width="420">
            <p>标题栏可拖动，页面其余部分保持可交互；窗口至少保留一角在视口内。</p>
        </DialogWindow>

        <ContextMenu :visible="contextMenuVisible" :x="contextMenuX" :y="contextMenuY" :items="contextItems" @close="contextMenuVisible = false" />
    </main>
</template>
