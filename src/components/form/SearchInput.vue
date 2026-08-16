<script setup lang="ts">
import {nextTick, ref} from "vue";
import IconButton from "../controls/IconButton.vue";
import {useFormFieldContext} from "./form-field-context";

const props = withDefaults(defineProps<{
    modelValue: string;
    id?: string;
    name?: string;
    placeholder?: string;
    disabled?: boolean;
    readonly?: boolean;
    required?: boolean;
    autofocus?: boolean;
    autocomplete?: string;
}>(), {
    id: "",
    name: "",
    placeholder: "",
    disabled: false,
    readonly: false,
    required: false,
    autofocus: false,
    autocomplete: "",
});

const emit = defineEmits<{
    (e: "update:modelValue", value: string): void;
    (e: "clear"): void;
}>();

const field = useFormFieldContext();
const inputRef = ref<HTMLInputElement | null>(null);

function clearValue(): void {
    emit("update:modelValue", "");
    emit("clear");
    void nextTick(() => inputRef.value?.focus());
}
</script>

<template>
    <div
        class="nb-ui-search-input nb-ui-control flex w-full items-center gap-2 border px-3 text-[var(--text-main)] transition-colors"
        :class="field?.invalid.value ? 'nb-ui-control-invalid' : ''"
    >
        <span class="i-lucide-search h-4 w-4 shrink-0 text-[var(--text-muted)]" aria-hidden="true"></span>
        <input
            ref="inputRef"
            :value="props.modelValue"
            :id="props.id || field?.inputId.value || undefined"
            :name="props.name || undefined"
            type="search"
            :placeholder="props.placeholder"
            :disabled="props.disabled"
            :readonly="props.readonly"
            :required="props.required || field?.required.value"
            :autofocus="props.autofocus"
            :autocomplete="props.autocomplete || undefined"
            :aria-describedby="field?.ariaDescribedby.value"
            :aria-invalid="field?.invalid.value || undefined"
            class="min-w-0 flex-1 bg-transparent text-sm text-[var(--text-main)] outline-none placeholder:text-[var(--text-muted)] disabled:cursor-not-allowed"
            @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)"
        >
        <IconButton
            v-if="props.modelValue && !props.disabled && !props.readonly"
            size="sm"
            title="清除搜索"
            aria-label="清除搜索"
            @click="clearValue"
        >
            <span class="i-lucide-x h-3.5 w-3.5" aria-hidden="true"></span>
        </IconButton>
    </div>
</template>

<style scoped>
.nb-ui-search-input {
    height: var(--search-h);
    border: var(--border-w) solid var(--control-outline);
    border-radius: var(--radius-pill);
    background: var(--control-surface);
}

.nb-ui-search-input input[type="search"]::-webkit-search-cancel-button {
    appearance: none;
}

.nb-ui-search-input input[type="search"]::-moz-search-clear {
    display: none;
}
</style>
