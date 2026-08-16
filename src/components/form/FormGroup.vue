<script setup lang="ts">
const props = withDefaults(defineProps<{
    legend?: string;
    description?: string;
    disabled?: boolean;
}>(), {
    legend: "",
    description: "",
    disabled: false,
});
</script>

<template>
    <fieldset class="nb-ui-form-group" :disabled="props.disabled">
        <legend v-if="props.legend" class="nb-ui-form-group__legend">{{ props.legend }}</legend>
        <p v-if="props.description" class="nb-ui-form-group__description">{{ props.description }}</p>
        <div class="nb-ui-form-group__rows">
            <slot />
        </div>
    </fieldset>
</template>

<style scoped>
.nb-ui-form-group {
    min-width: 0;
    margin: 0;
    padding: 0;
    overflow: hidden;
    border: var(--border-w) solid var(--panel-outline);
    border-radius: var(--radius-form-group);
    background: var(--panel-surface);
    color: var(--text-main);
}

.nb-ui-form-group__legend {
    margin: 0;
    padding: var(--space-5) var(--panel-p) 0;
    color: var(--text-main);
    font-size: var(--text-md);
    font-weight: var(--weight-strong);
    line-height: var(--leading-tight);
}

.nb-ui-form-group__description {
    margin: 0;
    padding: var(--space-2) var(--panel-p) var(--space-4);
    color: var(--text-muted);
    font-size: var(--text-xs);
    line-height: var(--leading-ui);
}

.nb-ui-form-group__rows {
    display: flex;
    min-width: 0;
    flex-direction: column;
}

.nb-ui-form-group__rows :deep(.nb-ui-form-row + .nb-ui-form-row) {
    border-top: var(--border-w) solid var(--divider);
}

.nb-ui-form-group:disabled {
    opacity: 0.6;
}
</style>
