<script setup lang="ts">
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

function updateValue(raw: string): void {
    if (raw.trim() === "") {
        emit("update:modelValue", null);
        return;
    }
    const value = Number(raw);
    emit("update:modelValue", Number.isFinite(value) ? value : null);
}
</script>

<template>
    <input
        :value="props.modelValue ?? ''"
        :id="props.id || field?.inputId.value || undefined"
        :name="props.name || undefined"
        type="number"
        :placeholder="props.placeholder"
        :disabled="props.disabled"
        :readonly="props.readonly"
        :required="props.required || field?.required.value"
        :autofocus="props.autofocus"
        :min="props.min"
        :max="props.max"
        :step="props.step"
        :aria-describedby="field?.ariaDescribedby.value"
        :aria-invalid="field?.invalid.value || undefined"
        class="nb-ui-control nb-ui-control-h-md nb-ui-control-px w-full rounded-[var(--radius-control)] border bg-[var(--control-surface)] text-sm text-[var(--text-main)] outline-none transition-colors placeholder:text-[var(--text-muted)] disabled:cursor-not-allowed disabled:opacity-60"
        :class="field?.invalid.value ? 'nb-ui-control-invalid' : ''"
        @input="updateValue(($event.target as HTMLInputElement).value)"
    >
</template>
