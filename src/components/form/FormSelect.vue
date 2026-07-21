<script setup lang="ts">
import {useFormFieldContext} from "./form-field-context";

export type FormSelectOption = {
    label: string;
    value: string;
    disabled?: boolean;
};

const props = withDefaults(defineProps<{
    modelValue: string;
    options: FormSelectOption[];
    id?: string;
    name?: string;
    disabled?: boolean;
    required?: boolean;
}>(), {
    id: "",
    name: "",
    disabled: false,
    required: false,
});

const emit = defineEmits<{
    (e: "update:modelValue", value: string): void;
}>();

const field = useFormFieldContext();
</script>

<template>
    <select
        :value="props.modelValue"
        :id="props.id || field?.inputId.value || undefined"
        :name="props.name || undefined"
        :disabled="props.disabled"
        :required="props.required || field?.required.value"
        :aria-describedby="field?.ariaDescribedby.value"
        :aria-invalid="field?.invalid.value || undefined"
        class="nb-ui-control h-9 w-full rounded-md border bg-[var(--bg-input)] px-3 text-sm text-[var(--text-main)] outline-none transition-colors disabled:cursor-not-allowed disabled:opacity-60"
        :class="field?.invalid.value ? 'nb-ui-control-invalid' : ''"
        @change="emit('update:modelValue', ($event.target as HTMLSelectElement).value)"
    >
        <option v-for="option in props.options" :key="option.value" :value="option.value" :disabled="option.disabled">{{ option.label }}</option>
    </select>
</template>
