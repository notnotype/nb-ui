import {mount} from "@vue/test-utils";
import {describe, expect, it} from "vitest";
import {defineComponent, h, ref} from "vue";
import type {Component} from "vue";
import {NB_THEME_COMPONENTS, useThemeComponent} from "../../theme/component-registry";
import TimePicker from "./TimePicker.vue";
import TimePickerDefault from "./TimePickerDefault.vue";
import {clampMinutes, formatMinutes, parseTimeToMinutes, timeOptions} from "./time-picker-contract";

/**
 * 时间选择器契约 v1 的一致性测试。
 *
 * **一份用例跑每一个实现**——这就是将来主题作者的自证手段：把自己的实现塞进
 * IMPLEMENTATIONS，全绿才算真的实现了 `time-picker@1`。
 *
 * 用例只从两个地方下手：`role="combobox"`（a11y 契约的一部分）与 v-model。
 * **不断言任何标签、class 或 DOM 层级**——Radix Themes 的直接反例是公开 props 一个没改、
 * 内部 HTML 重构照样破坏了依赖它的覆盖。
 */
const IMPLEMENTATIONS: {name: string; component: Component}[] = [
    {name: "default", component: TimePickerDefault},
    // 批 5 起：{name: "macos-wheel", component: TimePickerWheel}
];

/** 契约只保证触发器带 role="combobox"，所以测试也只认这一个入口 */
function trigger(wrapper: ReturnType<typeof mount>) {
    return wrapper.get('[role="combobox"]');
}

function emittedValues(wrapper: ReturnType<typeof mount>): (string | undefined)[] {
    return (wrapper.emitted("update:modelValue") ?? []).map((args) => (args as [string | undefined])[0]);
}

function lastValue(wrapper: ReturnType<typeof mount>): string | undefined {
    const values = emittedValues(wrapper);
    return values.at(-1);
}

describe.each(IMPLEMENTATIONS)("time-picker@1 contract: $name", ({component}) => {
    it("adjusts by step on ArrowDown / ArrowUp", async () => {
        const wrapper = mount(component, {props: {modelValue: "09:00", step: 15}});

        await trigger(wrapper).trigger("keydown", {key: "ArrowDown"});
        expect(lastValue(wrapper)).toBe("09:15");

        await wrapper.setProps({modelValue: "09:15"});
        await trigger(wrapper).trigger("keydown", {key: "ArrowUp"});
        expect(lastValue(wrapper)).toBe("09:00");
    });

    it("starts from min when there is no value yet", async () => {
        // 从 00:00 起步会让「营业时间 09:00 开始」这类场景第一下就落在范围外
        const wrapper = mount(component, {props: {modelValue: undefined, min: "09:00", step: 30}});

        await trigger(wrapper).trigger("keydown", {key: "ArrowDown"});

        expect(lastValue(wrapper)).toBe("09:00");
    });

    it("clamps to min and max", async () => {
        const low = mount(component, {props: {modelValue: "09:00", min: "09:00", max: "17:00", step: 30}});
        await trigger(low).trigger("keydown", {key: "ArrowUp"});
        expect(lastValue(low)).toBe("09:00");

        const high = mount(component, {props: {modelValue: "17:00", min: "09:00", max: "17:00", step: 30}});
        await trigger(high).trigger("keydown", {key: "ArrowDown"});
        expect(lastValue(high)).toBe("17:00");
    });

    it("ignores keyboard input while disabled", async () => {
        const wrapper = mount(component, {props: {modelValue: "09:00", disabled: true}});

        await trigger(wrapper).trigger("keydown", {key: "ArrowDown"});
        await trigger(wrapper).trigger("keydown", {key: "Enter"});

        expect(wrapper.emitted("update:modelValue")).toBeUndefined();
    });

    it("opens on Enter and reports it through aria-expanded", async () => {
        const wrapper = mount(component, {props: {modelValue: "09:00"}, attachTo: document.body});

        expect(trigger(wrapper).attributes("aria-expanded")).toBe("false");
        await trigger(wrapper).trigger("keydown", {key: "Enter"});
        expect(trigger(wrapper).attributes("aria-expanded")).toBe("true");

        wrapper.unmount();
    });

    it("rolls back to the value at focus time on Escape", async () => {
        const wrapper = mount(component, {props: {modelValue: "09:00", step: 30}, attachTo: document.body});

        await trigger(wrapper).trigger("focus");
        await trigger(wrapper).trigger("keydown", {key: "ArrowDown"});
        await wrapper.setProps({modelValue: "09:30"});
        await trigger(wrapper).trigger("keydown", {key: "ArrowDown"});
        await wrapper.setProps({modelValue: "10:00"});

        await trigger(wrapper).trigger("keydown", {key: "Escape"});

        expect(lastValue(wrapper)).toBe("09:00");
        wrapper.unmount();
    });

    it("returns focus to the trigger after closing", async () => {
        // 关闭后不还焦点，键盘用户会掉回文档开头
        const wrapper = mount(component, {props: {modelValue: "09:00"}, attachTo: document.body});

        await trigger(wrapper).trigger("keydown", {key: "Enter"});
        await trigger(wrapper).trigger("keydown", {key: "Enter"});
        await new Promise((resolve) => setTimeout(resolve, 0));

        expect(document.activeElement).toBe(trigger(wrapper).element);
        wrapper.unmount();
    });

    it("does not swallow Tab", async () => {
        const wrapper = mount(component, {props: {modelValue: "09:00"}});
        const event = new KeyboardEvent("keydown", {key: "Tab", cancelable: true, bubbles: true});

        trigger(wrapper).element.dispatchEvent(event);

        expect(event.defaultPrevented).toBe(false);
    });

    it("exposes aria-controls pointing at the popup it announces", () => {
        const wrapper = mount(component, {props: {modelValue: "09:00"}});

        expect(trigger(wrapper).attributes("aria-controls")).toBeTruthy();
    });
});

describe("time-picker arithmetic", () => {
    it("parses only zero-padded HH:mm", () => {
        expect(parseTimeToMinutes("09:05")).toBe(545);
        expect(parseTimeToMinutes("23:59")).toBe(1439);
        // 猜测比拒绝更难查：这些一律返回 null
        for (const bad of ["9:05", "09:5", "24:00", "09:60", "0905", "", "上午九点"]) {
            expect(parseTimeToMinutes(bad), `${bad} 不该被接受`).toBeNull();
        }
        expect(parseTimeToMinutes(undefined)).toBeNull();
    });

    it("formats with padding", () => {
        expect(formatMinutes(0)).toBe("00:00");
        expect(formatMinutes(545)).toBe("09:05");
    });

    it("clamps into the allowed window", () => {
        expect(clampMinutes(0, "09:00", "17:00")).toBe(540);
        expect(clampMinutes(2000, "09:00", "17:00")).toBe(1020);
        expect(clampMinutes(600, undefined, undefined)).toBe(600);
    });

    it("lists options from min, not from midnight", () => {
        expect(timeOptions("09:00", "10:00", 30)).toEqual(["09:00", "09:30", "10:00"]);
        // step 非法时回落到默认粒度，而不是死循环
        expect(timeOptions("09:00", "10:00", 0)).toEqual(["09:00", "09:30", "10:00"]);
    });
});

describe("theme component override", () => {
    const Marker = defineComponent({
        name: "MarkerTimePicker",
        setup: () => () => h("div", {"data-impl": "theme"}),
    });

    it("renders the library default when no theme provides one", () => {
        const wrapper = mount(TimePicker, {props: {modelValue: "09:00"}});

        expect(wrapper.find('[data-nb-time-picker="default"]').exists()).toBe(true);
    });

    it("renders the theme implementation when one is registered", () => {
        const wrapper = mount(TimePicker, {
            props: {modelValue: "09:00"},
            global: {provide: {[NB_THEME_COMPONENTS as symbol]: ref({"time-picker": Marker})}},
        });

        expect(wrapper.find('[data-impl="theme"]').exists()).toBe(true);
        expect(wrapper.find('[data-nb-time-picker="default"]').exists()).toBe(false);
    });

    it("falls back per component, not per theme", async () => {
        // 主题覆盖了别的组件不影响这一个：解析是按 key 逐个做的
        const wrapper = mount(TimePicker, {
            props: {modelValue: "09:00"},
            global: {provide: {[NB_THEME_COMPONENTS as symbol]: ref({"other-component": Marker})}},
        });

        expect(wrapper.find('[data-nb-time-picker="default"]').exists()).toBe(true);
    });

    it("keeps returning a renderable component when the override map empties", async () => {
        // 「切换主题不应让用户丢失核心功能」：主题只能替换实现，不能取消这个组件
        const overrides = ref<Record<string, Component>>({"time-picker": Marker});
        const Host = defineComponent({
            setup() {
                const impl = useThemeComponent("time-picker", TimePickerDefault);
                return () => h(impl.value, {modelValue: "09:00"});
            },
        });
        const wrapper = mount(Host, {global: {provide: {[NB_THEME_COMPONENTS as symbol]: overrides}}});
        expect(wrapper.find('[data-impl="theme"]').exists()).toBe(true);

        overrides.value = {};
        await wrapper.vm.$nextTick();

        expect(wrapper.find('[data-nb-time-picker="default"]').exists()).toBe(true);
    });

    it("forwards props and v-model through the resolution shell", async () => {
        // 壳不该吃掉任何东西：props 进得去，emits 出得来
        const wrapper = mount(TimePicker, {props: {modelValue: "09:00", step: 15}});

        await wrapper.get('[role="combobox"]').trigger("keydown", {key: "ArrowDown"});

        expect(lastValue(wrapper)).toBe("09:15");
    });
});
