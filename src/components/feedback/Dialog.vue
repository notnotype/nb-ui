<script setup lang="ts">
import {computed, getCurrentInstance, nextTick, onBeforeUnmount, onMounted, ref, watch} from "vue";
import {NB_Z_INDEX} from "../../theme/z-index";
import {getFocusable, trapTabKey} from "../../utils/focus-trap";
import IconButton from "../controls/IconButton.vue";

type DialogSize = "sm" | "default" | "md" | "lg" | "xl" | "full";
type DialogCloseReason = "overlay" | "cancel" | "close-button" | "esc";

type DialogSizePreset = {
    width: string;
    height: string;
    maxHeight: string;
};

const DIALOG_SIZE_PRESETS: Record<DialogSize, DialogSizePreset> = {
    sm: {width: "360px", height: "auto", maxHeight: "85vh"},
    default: {width: "420px", height: "auto", maxHeight: "85vh"},
    md: {width: "min(560px, calc(100vw - 32px))", height: "auto", maxHeight: "85vh"},
    lg: {width: "min(720px, calc(100vw - 32px))", height: "auto", maxHeight: "calc(100vh - 32px)"},
    xl: {width: "min(1080px, calc(100vw - 20px))", height: "min(780px, calc(100vh - 20px))", maxHeight: "calc(100vh - 20px)"},
    full: {width: "calc(100vw - 24px)", height: "calc(100vh - 24px)", maxHeight: "calc(100vh - 24px)"},
};

const props = withDefaults(defineProps<{
    modelValue: boolean;
    size?: DialogSize;
    title?: string;
    closable?: boolean;
    showHeader?: boolean;
    closeOnOverlay?: boolean;
    closeOnEsc?: boolean;
    width?: string;
    height?: string;
    maxHeight?: string;
    teleportTarget?: string | boolean;
    overlayType?: "transparent" | "blur" | "opaque";
    showCancel?: boolean;
    showFooter?: boolean;
    busy?: boolean;
    bodyClass?: string;
    headerClass?: string;
    cancelLabel?: string;
    confirmLabel?: string;
    closeLabel?: string;
}>(), {
    title: "",
    size: "default",
    closable: true,
    showHeader: true,
    closeOnOverlay: true,
    closeOnEsc: true,
    teleportTarget: "body",
    overlayType: "blur",
    showCancel: false,
    showFooter: true,
    busy: false,
    bodyClass: "",
    headerClass: "",
    cancelLabel: "取消",
    confirmLabel: "确认",
    closeLabel: "关闭",
});

const emit = defineEmits<{
    (e: "update:modelValue", value: boolean): void;
    (e: "confirm"): void;
    (e: "cancel"): void;
    (e: "request-close", reason: DialogCloseReason): void;
}>();

const instance = getCurrentInstance();
const overlayPointerButton = ref<number | null>(null);
const isMounted = ref(false);
const panelRef = ref<HTMLElement | null>(null);
// 打开前的焦点元素，关闭时归还
let previousFocus: HTMLElement | null = null;
// 滚动锁前 body 的 overflow 原值
let previousBodyOverflow: string | null = null;

function hasListener(name: "onRequestClose" | "onConfirm"): boolean {
    return Boolean(instance?.vnode.props && name in instance.vnode.props);
}

const hasRequestCloseListener = computed(() => hasListener("onRequestClose"));
const hasConfirmListener = computed(() => hasListener("onConfirm"));
const resolvedSizePreset = computed(() => DIALOG_SIZE_PRESETS[props.size]);
const resolvedWidth = computed(() => props.width ?? resolvedSizePreset.value.width);
const resolvedHeight = computed(() => props.height ?? resolvedSizePreset.value.height);
const resolvedMaxHeight = computed(() => props.maxHeight ?? resolvedSizePreset.value.maxHeight);

function closeImmediate(): void {
    emit("update:modelValue", false);
    emit("cancel");
}

function requestClose(reason: DialogCloseReason): void {
    if (props.busy) {
        return;
    }
    emit("request-close", reason);
    if (!hasRequestCloseListener.value) {
        closeImmediate();
    }
}

function handleConfirm(): void {
    if (props.busy) {
        return;
    }
    emit("confirm");
    if (!hasConfirmListener.value) {
        closeImmediate();
    }
}

function handleOverlayPointerDown(event: PointerEvent): void {
    overlayPointerButton.value = event.button;
}

function handleOverlayPointerUp(event: PointerEvent): void {
    const pressedButton = overlayPointerButton.value;
    overlayPointerButton.value = null;
    if (!props.closeOnOverlay || pressedButton === null || event.button !== pressedButton) {
        return;
    }
    if (event.button === 0 || event.button === 2) {
        requestClose("overlay");
    }
}

function handleOverlayContextMenu(event: MouseEvent): void {
    event.preventDefault();
}

function handleKeydown(event: KeyboardEvent): void {
    if (event.key === "Escape" && props.closeOnEsc) {
        requestClose("esc");
        return;
    }
    // 焦点陷阱：Tab 在面板内首尾循环
    if (panelRef.value) {
        trapTabKey(event, panelRef.value);
    }
}

/** 打开时的副作用：键盘监听、滚动锁、焦点移入面板 */
function activate(): void {
    document.addEventListener("keydown", handleKeydown);
    previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    previousBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    void nextTick(() => {
        const panel = panelRef.value;
        if (!panel) {
            return;
        }
        const target = getFocusable(panel)[0] ?? panel;
        target.focus();
    });
}

/** 关闭时的副作用：解除监听与滚动锁、焦点归还触发元素 */
function deactivate(): void {
    document.removeEventListener("keydown", handleKeydown);
    if (previousBodyOverflow !== null) {
        document.body.style.overflow = previousBodyOverflow;
        previousBodyOverflow = null;
    }
    previousFocus?.focus();
    previousFocus = null;
}

watch(() => props.modelValue, (visible) => {
    if (typeof document === "undefined") {
        return;
    }
    if (visible) {
        activate();
    } else {
        deactivate();
    }
});

onMounted(() => {
    isMounted.value = true;
    // 以 modelValue=true 初始挂载时 watch 不触发，手动补激活
    if (props.modelValue && typeof document !== "undefined") {
        activate();
    }
});

onBeforeUnmount(() => {
    if (typeof document !== "undefined") {
        deactivate();
    }
    overlayPointerButton.value = null;
});
</script>

<template>
    <Teleport v-if="isMounted" :to="typeof teleportTarget === 'string' ? teleportTarget : 'body'" :disabled="teleportTarget === false">
        <Transition name="nb-dialog">
            <div
                v-if="modelValue"
                class="fixed inset-0 flex items-center justify-center p-4 transition-colors duration-200"
                :style="{zIndex: NB_Z_INDEX.dialog}"
                :class="overlayType === 'transparent' ? 'bg-transparent' : overlayType === 'blur' ? 'bg-[var(--overlay-bg,rgba(0,0,0,0.4))] backdrop-blur-sm' : 'bg-[var(--overlay-bg,rgba(0,0,0,0.4))]'"
                @pointerdown.self="handleOverlayPointerDown"
                @pointerup.self="handleOverlayPointerUp"
                @contextmenu.self="handleOverlayContextMenu"
            >
                <section ref="panelRef" role="dialog" aria-modal="true" :aria-label="props.title || undefined" tabindex="-1" class="nb-ui-popover-surface flex flex-col overflow-hidden rounded-lg text-[var(--text-main)] outline-none" :style="{width: resolvedWidth, height: resolvedHeight, maxHeight: resolvedMaxHeight}">
                    <header v-if="props.showHeader" class="flex items-center justify-between gap-3 border-b border-[var(--border-color)] px-4 py-3" :class="props.headerClass">
                        <slot name="header">
                            <h2 class="min-w-0 flex-1 truncate text-base font-semibold">{{ props.title }}</h2>
                            <slot name="header-extra"></slot>
                            <IconButton v-if="props.closable" :title="props.closeLabel" :aria-label="props.closeLabel" :disabled="props.busy" @click="requestClose('close-button')">
                                <span class="i-lucide-x h-4 w-4"></span>
                            </IconButton>
                        </slot>
                    </header>
                    <div class="min-h-0 flex-1 overflow-y-auto px-4 py-4 text-sm leading-relaxed text-[var(--text-secondary)]" :class="props.bodyClass">
                        <slot />
                    </div>
                    <footer v-if="props.showFooter" class="flex items-center justify-end gap-2 border-t border-[var(--border-color)] px-4 py-3">
                        <slot name="footer" :confirm="handleConfirm" :cancel="() => requestClose('cancel')">
                            <button v-if="props.showCancel" type="button" class="nb-ui-focus-ring h-8 rounded-md border border-[var(--border-color)] bg-[var(--bg-input)] px-3 text-sm text-[var(--text-main)] transition-colors hover:bg-[var(--bg-hover)] disabled:cursor-not-allowed disabled:opacity-50" :disabled="props.busy" @click="requestClose('cancel')">{{ props.cancelLabel }}</button>
                            <button type="button" class="nb-ui-focus-ring h-8 rounded-md border border-transparent bg-[var(--accent-main)] px-3 text-sm font-medium text-[var(--text-inverse)] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50" :disabled="props.busy" @click="handleConfirm">{{ props.confirmLabel }}</button>
                        </slot>
                    </footer>
                </section>
            </div>
        </Transition>
    </Teleport>
</template>

<style scoped>
.nb-dialog-enter-active,
.nb-dialog-leave-active {
    transition: opacity 0.2s ease;
}

.nb-dialog-enter-active > section,
.nb-dialog-leave-active > section {
    transition: transform 0.2s ease, opacity 0.2s ease;
}

.nb-dialog-enter-from,
.nb-dialog-leave-to {
    opacity: 0;
}

.nb-dialog-enter-from > section,
.nb-dialog-leave-to > section {
    opacity: 0;
    transform: translateY(8px) scale(0.98);
}
</style>
