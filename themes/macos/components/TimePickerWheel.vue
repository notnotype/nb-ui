<script setup lang="ts">
import {computed, nextTick, ref, watch} from "vue";
import {
    TIME_PICKER_DEFAULT_STEP,
    clampMinutes,
    formatMinutes,
    parseTimeToMinutes,
} from "../../../src/components/form/time-picker-contract";
import type {TimePickerEmits, TimePickerProps} from "../../../src/components/form/time-picker-contract";

/**
 * macOS 主题的时间选择器：iOS 式滚轮。
 *
 * 与库默认实现（输入框 + 下拉列表）刻意做成**最大反差**——
 * 那个能直接打字、候选是一条竖列表；这个不能打字、小时和分钟是两根独立的滚轮。
 * 而 props、v-model、↑↓/Enter/Esc/Tab 的行为完全一致，两者跑的是同一份契约测试。
 *
 * 这正是要证明的事：**契约定在数据层，交互形态归主题**。
 * 如果契约里写了「有一个可输入的文本框」，这个实现根本不可能存在。
 *
 * 滚轮的滚动位置由 v-model 派生，不自己存一份——两份状态一定会漂移。
 * 用 scroll-snap 而不是手写惯性：浏览器原生的贴合已经够，自己实现只会在触控板上更差。
 */
const props = withDefaults(defineProps<TimePickerProps>(), {
    modelValue: undefined,
    min: undefined,
    max: undefined,
    step: TIME_PICKER_DEFAULT_STEP,
    disabled: false,
    invalid: false,
    placeholder: "--:--",
    id: undefined,
});

const emit = defineEmits<TimePickerEmits>();

const open = ref(false);
const trigger = ref<HTMLButtonElement | null>(null);
/** Esc 要回滚到的值：在触发器获得焦点的那一刻记下 */
const anchor = ref<string | undefined>(props.modelValue);

const listId = computed(() => `${props.id ?? "nb-time-picker"}-wheel`);
const label = computed(() => props.modelValue ?? props.placeholder);

const lowerBound = computed(() => parseTimeToMinutes(props.min ?? "00:00") ?? 0);
const upperBound = computed(() => parseTimeToMinutes(props.max ?? "23:59") ?? 24 * 60 - 1);
const current = computed(() => parseTimeToMinutes(props.modelValue));

/** 小时轮：只列范围内真正取得到的整点 */
const hours = computed(() => {
    const list: number[] = [];
    for (let h = Math.floor(lowerBound.value / 60); h <= Math.floor(upperBound.value / 60); h += 1) {
        list.push(h);
    }
    return list;
});

/** 分钟轮：按 step 分档，与列表实现的粒度口径一致 */
const minutes = computed(() => {
    const safeStep = Number.isFinite(props.step) && props.step > 0 ? Math.floor(props.step) : TIME_PICKER_DEFAULT_STEP;
    const list: number[] = [];
    for (let m = 0; m < 60; m += safeStep) {
        list.push(m);
    }
    return list;
});

const activeHour = computed(() => (current.value === null ? null : Math.floor(current.value / 60)));
const activeMinute = computed(() => (current.value === null ? null : current.value % 60));

function commit(value: number): void {
    emit("update:modelValue", formatMinutes(clampMinutes(value, props.min, props.max)));
}

/** ↑↓ 的增量。没有当前值时从 min 起步，与库默认实现同口径 */
function adjust(direction: 1 | -1): void {
    if (current.value === null) {
        commit(lowerBound.value);
        return;
    }
    commit(current.value + direction * props.step);
}

async function focusTrigger(): Promise<void> {
    await nextTick();
    trigger.value?.focus();
}

function close(): void {
    open.value = false;
    void focusTrigger();
}

function onFocus(): void {
    anchor.value = props.modelValue;
}

function onKeydown(event: KeyboardEvent): void {
    if (props.disabled) {
        return;
    }
    switch (event.key) {
        case "ArrowUp": {
            event.preventDefault();
            adjust(-1);
            break;
        }
        case "ArrowDown": {
            event.preventDefault();
            adjust(1);
            break;
        }
        case "Enter": {
            event.preventDefault();
            if (open.value) {
                close();
            } else {
                open.value = true;
            }
            break;
        }
        case "Escape": {
            event.preventDefault();
            emit("update:modelValue", anchor.value);
            close();
            break;
        }
        // Tab 不拦截：原生移焦是契约的一部分
        default: {
            break;
        }
    }
}

function pickHour(hour: number): void {
    commit(hour * 60 + (activeMinute.value ?? 0));
}

function pickMinute(minute: number): void {
    commit((activeHour.value ?? Math.floor(lowerBound.value / 60)) * 60 + minute);
}

/** 打开时把选中项滚到视野中央。滚动位置是派生的，所以每次打开都重算而不是记住 */
const hourColumn = ref<HTMLElement | null>(null);
const minuteColumn = ref<HTMLElement | null>(null);

watch(open, async (isOpen) => {
    if (!isOpen) {
        return;
    }
    await nextTick();
    for (const column of [hourColumn.value, minuteColumn.value]) {
        column?.querySelector('[aria-selected="true"]')?.scrollIntoView({block: "center"});
    }
});
</script>

<template>
    <div class="relative" data-nb-time-picker="macos-wheel">
        <button
            ref="trigger"
            type="button"
            role="combobox"
            :id="props.id || undefined"
            :disabled="props.disabled"
            :aria-expanded="open"
            :aria-controls="listId"
            aria-haspopup="listbox"
            :aria-invalid="props.invalid || undefined"
            class="nb-ui-control w-full border text-left outline-none transition-all disabled:cursor-not-allowed disabled:opacity-60"
            :style="{
                height: 'var(--control-h-md)',
                paddingInline: 'var(--control-px)',
                borderRadius: 'var(--radius-control)',
                borderWidth: 'var(--border-w)',
                borderColor: props.invalid ? 'var(--status-danger)' : 'var(--control-outline)',
                background: 'var(--control-surface)',
                backgroundImage: 'var(--surface-raise)',
                boxShadow: 'var(--inset-shadow)',
                fontSize: 'var(--text-sm)',
                fontFamily: 'var(--font-mono)',
                color: props.modelValue === undefined ? 'var(--text-muted)' : 'var(--text-main)',
            }"
            @focus="onFocus"
            @keydown="onKeydown"
            @click="open = props.disabled ? false : !open"
        >
            {{ label }}
        </button>

        <!--
            两根滚轮。玻璃走 --overlay-surface + --glass-blur-strong，与菜单/对话框同档：
            这是导航层材料，浮在内容之上，符合「玻璃只给导航层」那条规则。
        -->
        <div
            v-if="open"
            :id="listId"
            class="absolute left-0 z-30 flex overflow-hidden"
            :style="{
                marginTop: 'var(--space-2)',
                borderRadius: 'var(--radius-panel)',
                background: 'var(--overlay-surface)',
                backdropFilter: 'var(--glass-blur-strong)',
                WebkitBackdropFilter: 'var(--glass-blur-strong)',
                boxShadow: 'var(--elevation-popover)',
                border: 'var(--border-w) solid var(--panel-outline)',
            }"
        >
            <ul
                ref="hourColumn"
                role="listbox"
                aria-label="小时"
                class="nb-wheel-column h-40 overflow-y-auto"
                :style="{scrollSnapType: 'y mandatory', padding: 'var(--space-4) var(--space-2)'}"
            >
                <li
                    v-for="hour in hours"
                    :key="hour"
                    role="option"
                    :aria-selected="hour === activeHour"
                    class="cursor-pointer text-center"
                    :style="{
                        scrollSnapAlign: 'center',
                        minWidth: '3.5rem',
                        padding: 'var(--space-2) var(--space-4)',
                        borderRadius: 'var(--radius-pill)',
                        fontSize: 'var(--text-md)',
                        fontFamily: 'var(--font-mono)',
                        background: hour === activeHour ? 'var(--accent-bg)' : 'transparent',
                        color: hour === activeHour ? 'var(--accent-text)' : 'var(--text-secondary)',
                    }"
                    @click="pickHour(hour)"
                >
                    {{ String(hour).padStart(2, "0") }}
                </li>
            </ul>

            <ul
                ref="minuteColumn"
                role="listbox"
                aria-label="分钟"
                class="nb-wheel-column h-40 overflow-y-auto"
                :style="{
                    scrollSnapType: 'y mandatory',
                    padding: 'var(--space-4) var(--space-2)',
                    borderLeft: 'var(--border-w) solid var(--divider)',
                }"
            >
                <li
                    v-for="minute in minutes"
                    :key="minute"
                    role="option"
                    :aria-selected="minute === activeMinute"
                    class="cursor-pointer text-center"
                    :style="{
                        scrollSnapAlign: 'center',
                        minWidth: '3.5rem',
                        padding: 'var(--space-2) var(--space-4)',
                        borderRadius: 'var(--radius-pill)',
                        fontSize: 'var(--text-md)',
                        fontFamily: 'var(--font-mono)',
                        background: minute === activeMinute ? 'var(--accent-bg)' : 'transparent',
                        color: minute === activeMinute ? 'var(--accent-text)' : 'var(--text-secondary)',
                    }"
                    @click="pickMinute(minute)"
                >
                    {{ String(minute).padStart(2, "0") }}
                </li>
            </ul>
        </div>
    </div>
</template>

<style scoped>
/* 滚轮不显示滚动条：条会破坏「一根轮子」的隐喻，且两列各一条会挤掉数字的位置 */
.nb-wheel-column {
    scrollbar-width: none;
}

.nb-wheel-column::-webkit-scrollbar {
    display: none;
}
</style>
