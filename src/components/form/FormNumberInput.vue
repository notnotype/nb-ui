<script setup lang="ts">
import {NumberFieldDecrement, NumberFieldIncrement, NumberFieldInput, NumberFieldRoot} from "reka-ui";
import {useFormFieldContext} from "./form-field-context";

const props = withDefaults(defineProps<{
    modelValue: number | null;
    id?: string;
    name?: string;
    placeholder?: string;
    disabled?: boolean;
    readonly?: boolean;
    required?: boolean;
    autofocus?: boolean;
    min?: number;
    max?: number;
    step?: number;
}>(), {
    id: "",
    name: "",
    placeholder: "",
    disabled: false,
    readonly: false,
    required: false,
    autofocus: false,
});

const emit = defineEmits<{
    (e: "update:modelValue", value: number | null): void;
}>();

const field = useFormFieldContext();

function handleUpdate(value: number | null | undefined): void {
    emit("update:modelValue", value !== null && value !== undefined && Number.isFinite(value) ? value : null);
}
</script>

<template>
    <NumberFieldRoot
        :id="props.id || field?.inputId.value || undefined"
        :model-value="props.modelValue"
        :name="props.name || undefined"
        :required="props.required || field?.required.value"
        :disabled="props.disabled"
        :readonly="props.readonly"
        :min="props.min"
        :max="props.max"
        :step="props.step"
        class="nb-ui-control nb-ui-control-h-md flex w-full items-stretch overflow-hidden rounded-[var(--radius-control)] border bg-[var(--bg-input)] text-sm text-[var(--text-main)] transition-colors disabled:cursor-not-allowed disabled:opacity-60"
        :class="field?.invalid.value ? 'nb-ui-control-invalid' : ''"
        @update:model-value="handleUpdate"
    >
        <NumberFieldInput
            :placeholder="props.placeholder"
            :autofocus="props.autofocus"
            :aria-describedby="field?.ariaDescribedby.value"
            :aria-invalid="field?.invalid.value || undefined"
            class="min-w-0 flex-1 bg-transparent px-3 text-sm text-[var(--text-main)] outline-none placeholder:text-[var(--text-muted)]"
        />
        <span class="flex shrink-0 flex-col border-l border-[var(--border-color)]">
            <NumberFieldIncrement
                class="flex min-h-0 flex-1 w-[var(--control-h-sm)] items-center justify-center text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--text-main)] disabled:cursor-not-allowed disabled:opacity-45"
            >
                <span class="i-lucide-chevron-up h-3 w-3" aria-hidden="true"></span>
            </NumberFieldIncrement>
            <NumberFieldDecrement
                class="flex min-h-0 flex-1 w-[var(--control-h-sm)] items-center justify-center text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--text-main)] disabled:cursor-not-allowed disabled:opacity-45"
            >
                <span class="i-lucide-chevron-down h-3 w-3" aria-hidden="true"></span>
            </NumberFieldDecrement>
        </span>
    </NumberFieldRoot>
</template>
