<script setup lang="ts">
import {computed, nextTick, ref, watch} from "vue";
import {useFormFieldContext} from "./form-field-context";
import {
    TIME_PICKER_DEFAULT_STEP,
    clampMinutes,
    formatMinutes,
    parseTimeToMinutes,
    timeOptions,
} from "./time-picker-contract";
import type {TimePickerEmits, TimePickerProps} from "./time-picker-contract";

/**
 * 时间选择器的库默认实现：输入框 + 下拉时间列表。
 *
 * 与 macOS 主题的滚轮实现刻意做成最大反差（形态完全不同，契约完全相同）。
 * 这里的一切尺寸都走 token（`var(--control-h-md)` / `var(--radius-control)` …）——
 * 现有 28 个组件把刻度硬编码在模板里（FormSelect.vue 是 `h-9` / `px-3` / `text-sm`），
 * 那是阶段 2 要还的债，新组件不许照抄。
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

const field = useFormFieldContext();

const open = ref(false);
const draft = ref(props.modelValue ?? "");
const trigger = ref<HTMLInputElement | null>(null);
/** Esc 要回滚到的值：在触发器获得焦点的那一刻记下 */
const anchor = ref<string | undefined>(props.modelValue);

const listId = computed(() => `${props.id ?? field?.inputId.value ?? "nb-time-picker"}-listbox`);
const options = computed(() => timeOptions(props.min, props.max, props.step));
const invalid = computed(() => props.invalid || (field?.invalid.value ?? false));

// 外部改 v-model 时同步输入框文本；用户正在输入的中间态不受影响（那时不会有外部改动）
watch(
    () => props.modelValue,
    (value) => {
        draft.value = value ?? "";
    },
);

function commit(minutes: number): void {
    emit("update:modelValue", formatMinutes(clampMinutes(minutes, props.min, props.max)));
}

/** ↑↓ 的增量。没有当前值时从 min 起步，而不是从 00:00——min 通常本身就是想选的时刻 */
function adjust(direction: 1 | -1): void {
    const current = parseTimeToMinutes(props.modelValue);
    if (current === null) {
        commit(parseTimeToMinutes(props.min ?? "00:00") ?? 0);
        return;
    }
    commit(current + direction * props.step);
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
            draft.value = anchor.value ?? "";
            close();
            break;
        }
        // Tab 不拦截：原生移焦是契约的一部分
        default: {
            break;
        }
    }
}

/** 输入框里手打的文本。解析不出来就还原，不猜测——猜错比拒绝更难查 */
function onChange(): void {
    const minutes = parseTimeToMinutes(draft.value);
    if (minutes === null) {
        draft.value = props.modelValue ?? "";
        return;
    }
    commit(minutes);
}

function select(value: string): void {
    const minutes = parseTimeToMinutes(value);
    if (minutes !== null) {
        commit(minutes);
    }
    close();
}
</script>

<template>
    <div class="nb-ui-time-picker relative" data-nb-time-picker="default">
        <input
            ref="trigger"
            v-model="draft"
            type="text"
            role="combobox"
            autocomplete="off"
            :id="props.id || field?.inputId.value || undefined"
            :disabled="props.disabled"
            :placeholder="props.placeholder"
            :aria-expanded="open"
            :aria-controls="listId"
            aria-haspopup="listbox"
            :aria-invalid="invalid || undefined"
            :aria-describedby="field?.ariaDescribedby.value"
            class="nb-ui-control w-full border outline-none transition-colors disabled:cursor-not-allowed disabled:opacity-60"
            :class="invalid ? 'nb-ui-control-invalid' : ''"
            :style="{
                height: 'var(--control-h-md)',
                paddingInline: 'var(--control-px)',
                borderRadius: 'var(--radius-control)',
                borderWidth: 'var(--border-w)',
                borderColor: 'var(--control-outline)',
                background: 'var(--control-surface)',
                fontSize: 'var(--text-sm)',
                fontFamily: 'var(--font-ui)',
                color: 'var(--text-main)',
            }"
            @focus="onFocus"
            @keydown="onKeydown"
            @change="onChange"
            @click="open = props.disabled ? false : true"
        />

        <ul
            v-if="open"
            :id="listId"
            role="listbox"
            class="nb-ui-popover-surface absolute left-0 z-30 mt-1 max-h-60 w-full overflow-auto"
            :style="{
                borderRadius: 'var(--radius-panel)',
                background: 'var(--overlay-surface)',
                boxShadow: 'var(--elevation-popover)',
                padding: 'var(--space-2)',
            }"
        >
            <li
                v-for="option in options"
                :key="option"
                role="option"
                :aria-selected="option === props.modelValue"
                class="cursor-pointer"
                :style="{
                    padding: 'var(--space-2) var(--space-4)',
                    borderRadius: 'var(--radius-control)',
                    fontSize: 'var(--text-sm)',
                    fontFamily: 'var(--font-mono)',
                    background: option === props.modelValue ? 'var(--accent-bg)' : 'transparent',
                    color: option === props.modelValue ? 'var(--accent-text)' : 'var(--text-main)',
                }"
                @click="select(option)"
            >
                {{ option }}
            </li>
        </ul>
    </div>
</template>
