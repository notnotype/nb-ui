<script setup lang="ts">
const props = withDefaults(defineProps<{
    label?: string;
    description?: string;
    for?: string;
    disabled?: boolean;
}>(), {
    label: "",
    description: "",
    for: "",
    disabled: false,
});
</script>

<template>
    <div class="nb-ui-form-row" :class="props.disabled ? 'nb-ui-form-row--disabled' : ''" :aria-disabled="props.disabled || undefined">
        <div class="nb-ui-form-row__copy">
            <span v-if="$slots.leading" class="nb-ui-form-row__leading" aria-hidden="true">
                <slot name="leading" />
            </span>
            <div class="min-w-0">
                <label v-if="props.label && props.for" class="nb-ui-form-row__label" :for="props.for">{{ props.label }}</label>
                <span v-else-if="props.label" class="nb-ui-form-row__label">{{ props.label }}</span>
                <p v-if="props.description" class="nb-ui-form-row__description">{{ props.description }}</p>
            </div>
        </div>
        <div class="nb-ui-form-row__control">
            <slot />
        </div>
    </div>
</template>

<style scoped>
.nb-ui-form-row {
    display: grid;
    min-width: 0;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
    gap: var(--space-6);
    padding: var(--space-5) var(--panel-p);
    color: var(--text-main);
}

.nb-ui-form-row__copy {
    display: flex;
    min-width: 0;
    align-items: flex-start;
    gap: var(--space-3);
}

.nb-ui-form-row__leading {
    display: inline-flex;
    flex: 0 0 auto;
    align-items: center;
    justify-content: center;
    color: var(--text-muted);
}

.nb-ui-form-row__label {
    display: block;
    color: var(--text-main);
    font-size: var(--text-sm);
    font-weight: var(--weight-medium);
    line-height: var(--leading-ui);
}

.nb-ui-form-row__description {
    margin: var(--space-1) 0 0;
    color: var(--text-muted);
    font-size: var(--text-xs);
    line-height: var(--leading-ui);
}

.nb-ui-form-row__control {
    display: flex;
    min-width: 0;
    align-items: center;
    justify-content: flex-end;
}

.nb-ui-form-row--disabled {
    cursor: not-allowed;
}

@media (max-width: 640px) {
    .nb-ui-form-row {
        grid-template-columns: minmax(0, 1fr);
        gap: var(--space-3);
    }

    .nb-ui-form-row__control {
        justify-content: stretch;
    }

    .nb-ui-form-row__control :deep(> *) {
        max-width: 100%;
    }
}
</style>
