<script setup lang="ts">
import {useFormFieldContext} from "./form-field-context";

const props = withDefaults(defineProps<{
    modelValue: string;
    id?: string;
    name?: string;
    type?: string;
    placeholder?: string;
    disabled?: boolean;
    readonly?: boolean;
    required?: boolean;
    autofocus?: boolean;
    autocomplete?: string;
    inputmode?: "none" | "text" | "decimal" | "numeric" | "tel" | "search" | "email" | "url";
    minlength?: number;
    maxlength?: number;
}>(), {
    id: "",
    name: "",
    type: "text",
    placeholder: "",
    disabled: false,
    readonly: false,
    required: false,
    autofocus: false,
    autocomplete: "",
});

const emit = defineEmits<{
    (e: "update:modelValue", value: string): void;
}>();

const field = useFormFieldContext();
</script>

<template>
    <input
        :value="props.modelValue"
        :id="props.id || field?.inputId.value || undefined"
        :name="props.name || undefined"
        :type="props.type"
        :placeholder="props.placeholder"
        :disabled="props.disabled"
        :readonly="props.readonly"
        :required="props.required || field?.required.value"
        :autofocus="props.autofocus"
        :autocomplete="props.autocomplete || undefined"
        :inputmode="props.inputmode"
        :minlength="props.minlength"
        :maxlength="props.maxlength"
        :aria-describedby="field?.ariaDescribedby.value"
        :aria-invalid="field?.invalid.value || undefined"
        class="nb-ui-control nb-ui-control-h-md nb-ui-control-px w-full rounded-[var(--radius-control)] border bg-[var(--control-surface)] text-sm text-[var(--text-main)] outline-none transition-colors placeholder:text-[var(--text-muted)] disabled:cursor-not-allowed disabled:opacity-60"
        :class="field?.invalid.value ? 'nb-ui-control-invalid' : ''"
        @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)"
    >
</template>
