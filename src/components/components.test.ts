import {mount} from "@vue/test-utils";
import {describe, expect, it, vi} from "vitest";
import Button from "./controls/Button.vue";
import IconButton from "./controls/IconButton.vue";
import Pagination from "./controls/Pagination.vue";
import SegmentedControl from "./controls/SegmentedControl.vue";
import SwitchField from "./controls/SwitchField.vue";
import Tabs from "./controls/Tabs.vue";
import {paginationRange} from "./controls/pagination-range";
import Badge from "./display/Badge.vue";
import Table from "./display/Table.vue";
import Notification from "./feedback/Notification.vue";
import NotificationViewport from "./feedback/NotificationViewport.vue";
import {clampMenuPosition, computeSubmenuPosition} from "./feedback/context-menu-position";
import Combobox from "./form/Combobox.vue";
import {moveHighlight} from "./form/option-highlight";
import FormCheckbox from "./form/FormCheckbox.vue";
import FormField from "./form/FormField.vue";
import FormInput from "./form/FormInput.vue";
import TagInput from "./form/TagInput.vue";
import Panel from "./layout/Panel.vue";
import {useNotification} from "../composables/useNotification";
import {getFocusable, trapTabKey} from "../utils/focus-trap";

describe("nb-ui components", () => {
    it("renders button loading and disabled state", () => {
        const wrapper = mount(Button, {
            props: {loading: true, variant: "danger"},
            slots: {default: "保存"},
        });

        expect(wrapper.text()).toContain("保存");
        expect(wrapper.attributes("disabled")).toBeDefined();
        expect(wrapper.attributes("aria-busy")).toBe("true");
        expect(wrapper.classes()).toContain("bg-[var(--status-danger)]");
    });

    it("renders panel slot content", () => {
        const wrapper = mount(Panel, {
            props: {tone: "subtle", padding: "sm"},
            slots: {default: "<p>内容</p>"},
        });

        expect(wrapper.text()).toContain("内容");
        expect(wrapper.classes()).toContain("bg-[var(--bg-subtle)]");
        expect(wrapper.classes()).toContain("p-3");
    });

    it("passes common input attributes to the native input", () => {
        const wrapper = mount(FormInput, {
            props: {
                modelValue: "abc",
                id: "username",
                name: "username",
                required: true,
                maxlength: 32,
            },
        });
        const input = wrapper.get("input");

        expect(input.attributes("id")).toBe("username");
        expect(input.attributes("name")).toBe("username");
        expect(input.attributes("required")).toBeDefined();
        expect(input.attributes("maxlength")).toBe("32");
    });

    it("renders required mark and error in form field", () => {
        const wrapper = mount(FormField, {
            props: {label: "用户名", required: true, error: "必填"},
            slots: {default: "<input />"},
        });

        expect(wrapper.text()).toContain("用户名");
        expect(wrapper.text()).toContain("*");
        expect(wrapper.text()).toContain("必填");
    });

    it("connects form field semantics to nested inputs", () => {
        const wrapper = mount({
            components: {FormField, FormInput},
            data: () => ({value: ""}),
            template: `
                <FormField label="用户名" description="公开显示" required>
                    <FormInput v-model="value" name="username" />
                </FormField>
            `,
        });
        const input = wrapper.get("input");
        const description = wrapper.get("[id$='-description']");

        expect(input.attributes("id")).toBeTruthy();
        expect(input.attributes("required")).toBeDefined();
        expect(input.attributes("aria-describedby")).toBe(description.attributes("id"));
    });

    it("renders themed icon button danger state", () => {
        const wrapper = mount(IconButton, {
            props: {title: "删除", variant: "danger"},
            slots: {default: "<span />"},
        });
        const button = wrapper.get("button");

        expect(button.attributes("aria-label")).toBe("删除");
        expect(button.classes()).toContain("hover:text-[var(--status-danger)]");
    });

    it("renders segmented control as a labelled group", () => {
        const wrapper = mount(SegmentedControl, {
            props: {
                modelValue: "list",
                ariaLabel: "视图",
                options: [
                    {label: "列表", value: "list"},
                    {label: "网格", value: "grid"},
                ],
            },
        });
        const group = wrapper.get("[role='group']");

        expect(group.attributes("role")).toBe("group");
        expect(group.attributes("aria-label")).toBe("视图");
        expect(wrapper.findAll("button")[0]?.attributes("aria-pressed")).toBe("true");
    });

    it("renders switch field with switch semantics", async () => {
        const wrapper = mount(SwitchField, {
            props: {modelValue: false, label: "启用"},
        });
        const button = wrapper.get("button");

        expect(button.attributes("role")).toBe("switch");
        expect(button.attributes("aria-checked")).toBe("false");
        await button.trigger("click");
        expect(wrapper.emitted("update:modelValue")?.[0]).toEqual([true]);
    });

    it("renders notifications with theme tone classes", () => {
        const notification = useNotification();
        const id = notification.success("保存成功");
        const wrapper = mount(NotificationViewport, {
            global: {
                stubs: {
                    ClientOnly: {template: "<slot />"},
                },
            },
        });

        expect(wrapper.find(".nb-notification--success").exists()).toBe(true);
        notification.remove(id);
    });

    it("renders notification action and dismiss events", async () => {
        const wrapper = mount(Notification, {
            props: {
                tone: "warning",
                title: "注意",
                message: "需要处理",
                actionLabel: "查看",
                dismissible: true,
            },
        });

        expect(wrapper.find(".nb-notification--warning").exists()).toBe(true);
        expect(wrapper.text()).toContain("注意");
        expect(wrapper.text()).toContain("需要处理");
        await wrapper.get("button").trigger("click");
        await wrapper.findAll("button")[1]?.trigger("click");
        expect(wrapper.emitted("action")).toHaveLength(1);
        expect(wrapper.emitted("dismiss")).toHaveLength(1);
    });

    it("renders themed checkbox and emits updates", async () => {
        const wrapper = mount(FormCheckbox, {
            props: {modelValue: false, label: "接收通知"},
        });
        const input = wrapper.get("input");

        expect(input.classes()).toContain("peer");
        await input.setValue(true);
        expect(wrapper.emitted("update:modelValue")?.[0]).toEqual([true]);
    });

    it("passes form field semantics to checkboxes", () => {
        const wrapper = mount({
            components: {FormCheckbox, FormField},
            data: () => ({value: false}),
            template: `
                <FormField label="许可" description="用于测试" required>
                    <FormCheckbox v-model="value" label="同意" name="agree" />
                </FormField>
            `,
        });
        const input = wrapper.get("input");
        const description = wrapper.get("[id$='-description']");

        expect(input.attributes("required")).toBeDefined();
        expect(input.attributes("aria-describedby")).toBe(description.attributes("id"));
    });

    it("shows danger border on inputs inside an errored form field", () => {
        const wrapper = mount({
            components: {FormField, FormInput},
            data: () => ({value: ""}),
            template: `
                <FormField label="用户名" error="必填">
                    <FormInput v-model="value" name="username" />
                </FormField>
            `,
        });
        const input = wrapper.get("input");

        expect(input.attributes("aria-invalid")).toBe("true");
        expect(input.classes()).toContain("nb-ui-control-invalid");
    });
});

describe("nb-ui pagination range", () => {
    it("returns all pages when page count fits without folding", () => {
        expect(paginationRange(1, 7, 1)).toEqual([1, 2, 3, 4, 5, 6, 7]);
        expect(paginationRange(4, 7, 1)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    });

    it("folds the right side when current page is near the start", () => {
        expect(paginationRange(2, 12, 1)).toEqual([1, 2, 3, 4, 5, "ellipsis-end", 12]);
    });

    it("folds the left side when current page is near the end", () => {
        expect(paginationRange(11, 12, 1)).toEqual([1, "ellipsis-start", 8, 9, 10, 11, 12]);
    });

    it("folds both sides when current page is in the middle", () => {
        expect(paginationRange(6, 12, 1)).toEqual([1, "ellipsis-start", 5, 6, 7, "ellipsis-end", 12]);
    });

    it("clamps out-of-range pages and handles empty page count", () => {
        expect(paginationRange(99, 12, 1)).toEqual([1, "ellipsis-start", 8, 9, 10, 11, 12]);
        expect(paginationRange(-3, 12, 1)).toEqual([1, 2, 3, 4, 5, "ellipsis-end", 12]);
        expect(paginationRange(1, 0, 1)).toEqual([]);
    });

    it("respects a wider sibling window", () => {
        expect(paginationRange(10, 20, 2)).toEqual([1, "ellipsis-start", 8, 9, 10, 11, 12, "ellipsis-end", 20]);
    });
});

describe("nb-ui new primitives", () => {
    it("renders pagination pages with current marker and emits page updates", async () => {
        const wrapper = mount(Pagination, {
            props: {page: 6, pageCount: 12},
        });
        const current = wrapper.get("[aria-current='page']");

        expect(current.text()).toBe("6");
        expect(wrapper.text()).toContain("…");
        const buttons = wrapper.findAll("button");
        await buttons[buttons.length - 1]?.trigger("click");
        expect(wrapper.emitted("update:page")?.[0]).toEqual([7]);
    });

    it("renders tabs with tab semantics and arrow key navigation", async () => {
        const wrapper = mount(Tabs, {
            props: {
                modelValue: "a",
                ariaLabel: "视图",
                items: [
                    {value: "a", label: "A"},
                    {value: "b", label: "B"},
                    {value: "c", label: "C", disabled: true},
                ],
            },
            attachTo: document.body,
        });
        const tablist = wrapper.get("[role='tablist']");
        const tabs = wrapper.findAll("[role='tab']");

        expect(tabs[0]?.attributes("aria-selected")).toBe("true");
        expect(tabs[1]?.attributes("tabindex")).toBe("-1");
        await tablist.trigger("keydown", {key: "ArrowRight"});
        expect(wrapper.emitted("update:modelValue")?.[0]).toEqual(["b"]);
        // 禁用项被跳过：从 b 再右移应回到 a 而不是 c
        await wrapper.setProps({modelValue: "b"});
        await tablist.trigger("keydown", {key: "ArrowRight"});
        expect(wrapper.emitted("update:modelValue")?.[1]).toEqual(["a"]);
        wrapper.unmount();
    });

    it("renders badge tones and variants", () => {
        const wrapper = mount(Badge, {
            props: {tone: "success", variant: "outline", dot: true},
            slots: {default: "已同步"},
        });

        expect(wrapper.text()).toContain("已同步");
        expect(wrapper.classes()).toContain("nb-badge--success");
        expect(wrapper.classes()).toContain("nb-badge--outline");
    });

    it("renders table rows, custom cell slots and empty state", () => {
        // mount 无法从 props 推断泛型 Row，用宿主模板组件挂载（与本文件 FormField 测试同风格）
        const wrapper = mount({
            components: {Table},
            data: () => ({
                columns: [
                    {key: "name", label: "名称"},
                    {key: "role", label: "角色"},
                ],
                rows: [
                    {id: "1", name: "Ada", role: "admin"},
                    {id: "2", name: "Ben", role: "user"},
                ],
            }),
            template: `
                <Table :columns="columns" :rows="rows" row-key="id">
                    <template #cell-role="{value}"><em>{{ value }}</em></template>
                </Table>
            `,
        });

        expect(wrapper.findAll("tbody tr")).toHaveLength(2);
        expect(wrapper.find("em").text()).toBe("admin");

        const empty = mount({
            components: {Table},
            data: () => ({columns: [{key: "name", label: "名称"}], rows: []}),
            template: `<Table :columns="columns" :rows="rows" empty-text="没有成员" />`,
        });
        expect(empty.text()).toContain("没有成员");
    });
});

describe("nb-ui context menu position", () => {
    const viewport = {width: 1000, height: 800};

    it("keeps position when the menu fits", () => {
        expect(clampMenuPosition(100, 100, {width: 200, height: 300}, viewport)).toEqual({x: 100, y: 100});
    });

    it("pulls the menu back on right/bottom overflow", () => {
        expect(clampMenuPosition(900, 100, {width: 200, height: 300}, viewport)).toEqual({x: 792, y: 100});
        expect(clampMenuPosition(100, 700, {width: 200, height: 300}, viewport)).toEqual({x: 100, y: 492});
    });

    it("clamps to the viewport padding at minimum", () => {
        expect(clampMenuPosition(-50, -50, {width: 200, height: 300}, viewport)).toEqual({x: 8, y: 8});
        expect(clampMenuPosition(0, 0, {width: 2000, height: 2000}, viewport)).toEqual({x: 8, y: 8});
    });

    it("anchors the submenu to the item's right edge", () => {
        const anchor = {top: 100, left: 300, right: 480};
        expect(computeSubmenuPosition(anchor, {width: 180, height: 200}, viewport)).toEqual({x: 479, y: 96});
    });

    it("flips the submenu to the left on right overflow", () => {
        const anchor = {top: 100, left: 700, right: 880};
        expect(computeSubmenuPosition(anchor, {width: 180, height: 200}, viewport)).toEqual({x: 521, y: 96});
    });

    it("sticks the submenu to the bottom on vertical overflow", () => {
        const anchor = {top: 700, left: 300, right: 480};
        expect(computeSubmenuPosition(anchor, {width: 180, height: 200}, viewport)).toEqual({x: 479, y: 592});
    });
});

describe("nb-ui a11y round", () => {
    it("navigates combobox options with keyboard", async () => {
        const wrapper = mount(Combobox, {
            props: {modelValue: null, options: ["alpha", "beta", "gamma"]},
            attachTo: document.body,
        });
        const input = wrapper.get("input");

        await input.trigger("keydown", {key: "ArrowDown"});
        expect(wrapper.find("[role='listbox']").exists()).toBe(true);
        expect(input.attributes("aria-activedescendant")).toContain("-opt-0");

        await input.trigger("keydown", {key: "ArrowDown"});
        expect(input.attributes("aria-activedescendant")).toContain("-opt-1");

        await input.trigger("keydown", {key: "Enter"});
        expect(wrapper.emitted("update:modelValue")?.[0]).toEqual(["beta"]);
        wrapper.unmount();
    });

    it("closes the combobox listbox with escape", async () => {
        const wrapper = mount(Combobox, {
            props: {modelValue: null, options: ["alpha", "beta"]},
            attachTo: document.body,
        });
        const input = wrapper.get("input");

        await input.trigger("keydown", {key: "ArrowDown"});
        expect(wrapper.find("[role='listbox']").exists()).toBe(true);
        await input.trigger("keydown", {key: "Escape"});
        expect(wrapper.find("[role='listbox']").exists()).toBe(false);
        wrapper.unmount();
    });

    it("pauses and resumes notification auto dismiss", () => {
        vi.useFakeTimers();
        const notification = useNotification();
        const id = notification.info("悬停暂停", {duration: 1000});

        vi.advanceTimersByTime(500);
        notification.pause(id);
        vi.advanceTimersByTime(5000);
        expect(notification.notifications.value.some((item) => item.id === id)).toBe(true);

        notification.resume(id);
        vi.advanceTimersByTime(1000);
        expect(notification.notifications.value.some((item) => item.id === id)).toBe(false);
        vi.useRealTimers();
    });

    it("collects focusable elements and cycles tab focus", () => {
        const root = document.createElement("div");
        root.innerHTML = "<button id='first'>A</button><input id='mid'><button id='last' disabled>B</button><a id='link' href='#'>L</a>";
        document.body.appendChild(root);

        const focusable = getFocusable(root);
        expect(focusable.map((el) => el.id)).toEqual(["first", "mid", "link"]);

        (root.querySelector("#link") as HTMLElement).focus();
        const forward = new KeyboardEvent("keydown", {key: "Tab", cancelable: true});
        trapTabKey(forward, root);
        expect(document.activeElement?.id).toBe("first");
        expect(forward.defaultPrevented).toBe(true);

        const backward = new KeyboardEvent("keydown", {key: "Tab", shiftKey: true, cancelable: true});
        trapTabKey(backward, root);
        expect(document.activeElement?.id).toBe("link");
        root.remove();
    });

    it("adds and removes tags via keyboard", async () => {
        const wrapper = mount(TagInput, {
            props: {modelValue: ["vue"]},
        });
        const input = wrapper.get("input");

        await input.setValue("nuxt");
        await input.trigger("keydown", {key: "Enter"});
        expect(wrapper.emitted("update:modelValue")?.[0]).toEqual([["vue", "nuxt"]]);

        await input.setValue("");
        await input.trigger("keydown", {key: "Backspace"});
        expect(wrapper.emitted("update:modelValue")?.[1]).toEqual([[]]);
    });
});

describe("nb-ui option highlight", () => {
    const options = [{disabled: false}, {disabled: true}, {}, {disabled: true}, {}];

    it("cycles forward and backward skipping disabled options", () => {
        expect(moveHighlight(options, 0, "next")).toBe(2);
        expect(moveHighlight(options, 2, "next")).toBe(4);
        expect(moveHighlight(options, 4, "next")).toBe(0);
        expect(moveHighlight(options, 0, "prev")).toBe(4);
    });

    it("starts from the edges when current is not enabled", () => {
        expect(moveHighlight(options, -1, "next")).toBe(0);
        expect(moveHighlight(options, -1, "prev")).toBe(4);
        expect(moveHighlight(options, 1, "next")).toBe(0);
    });

    it("jumps to first and last enabled options", () => {
        expect(moveHighlight(options, 2, "first")).toBe(0);
        expect(moveHighlight(options, 2, "last")).toBe(4);
    });

    it("returns -1 when nothing is enabled", () => {
        expect(moveHighlight([{disabled: true}, {disabled: true}], 0, "next")).toBe(-1);
        expect(moveHighlight([], -1, "first")).toBe(-1);
    });
});

describe("nb-ui notification clearAll", () => {
    it("removes every notification and its timers", () => {
        vi.useFakeTimers();
        const notification = useNotification();
        notification.info("一");
        notification.info("二");
        expect(notification.notifications.value.length).toBeGreaterThanOrEqual(2);

        notification.clearAll();
        expect(notification.notifications.value).toHaveLength(0);
        // 计时器已清：时间推进不应报错或复活任何通知
        vi.advanceTimersByTime(10000);
        expect(notification.notifications.value).toHaveLength(0);
        vi.useRealTimers();
    });
});
