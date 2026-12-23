<script setup lang="ts">
import { useThemeScope } from '../../theme/context';
import { computed, nextTick, ref, watch, onBeforeUnmount, useSlots, type CSSProperties, type VNode } from 'vue';
import Cursor from '../Cursor/Cursor.vue';
import Button from '../Button/Button.vue';
import Typewriter from '../Typewriter/Typewriter.vue';

const FOCUSABLE_SELECTOR = [
    'a[href]',
    'area[href]',
    'button:not([disabled])',
    'input:not([disabled]):not([type="hidden"])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    '[tabindex]:not([tabindex="-1"])',
    'audio[controls]',
    'video[controls]',
    '[contenteditable]:not([contenteditable="false"])',
].join(',');

function getFocusable(root: HTMLElement): HTMLElement[] {
    return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
        (el) => !el.hasAttribute('disabled') && el.getAttribute('aria-hidden') !== 'true'
    );
}

interface Props {
    open: boolean;
    variant?: 'default' | 'game';
    title?: string;
    width?: number | string;
    maskClosable?: boolean;
    /** 底部区域。null 不渲染；省略时由 showFooter 决定默认按钮 */
    footer?: VNode | string | null;
    showFooter?: boolean;
    typewriter?: boolean;
    typeSpeed?: number;
    maskStyle?: CSSProperties;
}

const props = withDefaults(defineProps<Props>(), {
    variant: 'game',
    width: 520,
    maskClosable: true,
    showFooter: true,
    typewriter: true,
    typeSpeed: 80,
});

const emit = defineEmits<{
    (e: 'update:open', v: boolean): void;
    (e: 'close'): void;
    (e: 'ok'): void;
}>();

const slots = useSlots();

defineSlots<{
    default?: () => unknown;
    title?: () => unknown;
    footer?: () => unknown;
}>();

// 底部渲染判定：对齐 React —— footer===null 不渲染；给 footer prop 或 #footer 插槽则渲染之；
// 否则按 showFooter（Vue 便捷开关，默认 true）决定是否渲染默认 取消/确定。
const footerVisible = computed(() => {
    if (props.footer === null) return false;
    if (slots.footer) return true;
    if (props.footer) return true;
    return props.showFooter;
});
const hasCustomFooter = computed(() => !!props.footer);

const widthStyle = computed(() => ({
    width: typeof props.width === 'number' ? `${props.width}px` : props.width,
}));

const playKey = ref(0);
const dialogRef = ref<HTMLDivElement | null>(null);
let previouslyFocused: HTMLElement | null = null;

const idBase = `animal-modal-${Math.random().toString(36).slice(2, 10)}`;
const titleId = `${idBase}-title`;
const bodyId = `${idBase}-body`;

function handleClose() {
    emit('update:open', false);
    emit('close');
}

function handleOk() {
    emit('ok');
}

function handleMask() {
    if (props.maskClosable) handleClose();
}

function handleKeyDown(e: KeyboardEvent) {
    if (e.key === 'Escape') {
        handleClose();
        return;
    }
    if (e.key !== 'Tab') return;
    const dialog = dialogRef.value;
    if (!dialog) return;
    const focusables = getFocusable(dialog);
    if (focusables.length === 0) {
        e.preventDefault();
        dialog.focus();
        return;
    }
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = document.activeElement as HTMLElement | null;
    if (e.shiftKey) {
        if (active === first || !dialog.contains(active)) {
            e.preventDefault();
            last.focus();
        }
    } else {
        if (active === last || !dialog.contains(active)) {
            e.preventDefault();
            first.focus();
        }
    }
}

watch(
    () => props.open,
    (v) => {
        if (typeof document === 'undefined') return;
        if (v) {
            document.body.style.overflow = 'hidden';
            document.addEventListener('keydown', handleKeyDown);
            playKey.value += 1;
            previouslyFocused = (document.activeElement as HTMLElement) ?? null;
            nextTick(() => {
                const dialog = dialogRef.value;
                if (!dialog) return;
                const focusables = getFocusable(dialog);
                (focusables[0] ?? dialog).focus();
            });
        } else {
            document.body.style.overflow = '';
            document.removeEventListener('keydown', handleKeyDown);
            previouslyFocused?.focus?.();
        }
    },
    { immediate: true }
);

onBeforeUnmount(() => {
    if (typeof document !== 'undefined') {
        document.body.style.overflow = '';
        document.removeEventListener('keydown', handleKeyDown);
    }
});

const themeScope = useThemeScope();
</script>

<template>
    <Teleport to="body">
        <Cursor v-if="open" v-bind="themeScope">
            <div class="animal-modal__mask" :style="maskStyle" @click="handleMask">
                <div
                    ref="dialogRef"
                    class="animal-modal"
                    :class="{ 'animal-modal--game': variant === 'game' }"
                    :style="widthStyle"
                    role="dialog"
                    aria-modal="true"
                    :aria-labelledby="title ? titleId : undefined"
                    :aria-describedby="bodyId"
                    tabindex="-1"
                    @click.stop
                >
                    <svg v-if="variant === 'game'" class="animal-modal__svg-defs" aria-hidden="true">
                        <clipPath id="animal-modal-clip" clipPathUnits="objectBoundingBox">
                            <path
                                d="M0.501,0.005 L0.501,0.005 L0.523,0.005 L0.549,0.006 C0.704,0.01,0.796,0.017,0.825,0.027 L0.827,0.028 C0.872,0.045,0.939,0.044,0.978,0.17 C1,0.254,1,0.365,0.99,0.505 L0.988,0.513 C0.979,0.558,0.971,0.598,0.965,0.633 C0.956,0.689,0.979,0.77,0.964,0.865 C0.953,0.928,0.921,0.966,0.869,0.979 C0.821,0.986,0.773,0.992,0.726,0.995 L0.712,0.996 L0.694,0.997 C0.648,1,0.586,1,0.507,1 L0.501,1 L0.464,1 C0.385,1,0.325,0.998,0.283,0.995 C0.234,0.992,0.184,0.987,0.133,0.979 C0.081,0.966,0.05,0.928,0.039,0.865 C0.023,0.77,0.047,0.689,0.037,0.633 C0.031,0.595,0.023,0.552,0.013,0.505 C-0.006,0.365,-0.002,0.254,0.024,0.17 C0.064,0.045,0.13,0.045,0.174,0.028 L0.175,0.028 C0.204,0.017,0.303,0.009,0.474,0.005 L0.501,0.005"
                            />
                        </clipPath>
                    </svg>
                    <div class="animal-modal__body" :class="{ 'animal-modal__body--game': variant === 'game' }">
                        <div v-if="$slots.title || title" class="animal-modal__header">
                            <div :id="titleId" class="animal-modal__title">
                                <slot name="title">
                                    {{ title }}
                                </slot>
                            </div>
                        </div>
                        <div :id="bodyId" class="animal-modal__content">
                            <Typewriter v-if="typewriter" :speed="typeSpeed" :trigger="playKey">
                                <slot />
                            </Typewriter>
                            <slot v-else />
                        </div>
                        <div v-if="footerVisible" class="animal-modal__footer">
                            <slot name="footer">
                                <template v-if="hasCustomFooter">{{ footer }}</template>
                                <template v-else>
                                    <Button type="primary" @click="handleClose"> 取消 </Button>
                                    <Button type="primary" @click="handleOk"> 确定 </Button>
                                </template>
                            </slot>
                        </div>
                    </div>
                </div>
            </div>
        </Cursor>
    </Teleport>
</template>

<style lang="less" scoped>
@import '@/styles/variables.less';

.animal-modal {
    position: relative;
    max-width: calc(100vw - 32px);
    max-height: calc(100vh - 64px);
    display: flex;
    flex-direction: column;
    animation: animal-modal-zoom-in 0.3s ease;

    &--game {
        border-radius: 0;
    }

    &__mask {
        position: fixed;
        inset: 0;
        z-index: 1000;
        display: flex;
        align-items: center;
        justify-content: center;
        background: var(--animal-modal-mask);
        animation: animal-modal-fade-in 0.25s ease;

        // 弹层外壳整体不可选中。
        // .animal-modal 是 tabindex="-1" 的焦点容器（焦点陷阱需要），点击弹窗内任意非交互
        // 文字时焦点会落到它身上；WebKit/Safari 在元素获得焦点时会自动选中其内容，
        // 于是「打开弹窗 → 双击标题」会把标题刷成选中态。
        // 外壳统一 user-select: none，内容区再用 user-select: text 放行。
        user-select: none;
    }

    &__svg-defs {
        position: absolute;
        width: 0;
        height: 0;
    }

    &__body {
        width: 100%;
        height: 100%;
        padding: 40px 35px 25px;
        background: var(--animal-modal-background);
        color: var(--animal-text-color-overlay);
        font-family: @font-family;
        display: flex;
        flex-direction: column;
        overflow: hidden;
        border-radius: 22px;
        box-shadow: 0 18px 50px -12px rgba(0, 0, 0, 0.25);

        &--game {
            border-radius: 0;
            box-shadow: none;
            clip-path: url(#animal-modal-clip);
            padding: 48px 48px 32px;
        }
    }

    &__header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding-bottom: 15px;
    }

    &__title {
        font-size: 28px;
        font-weight: 700;
        color: var(--animal-text-color-container);
    }

    &__content {
        padding-bottom: 20px;
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        overflow-y: auto;
        flex: 1;
        font-size: 20px;
        font-weight: 600;
        line-height: 1.6;
        color: var(--animal-modal-color);
        // 内容区恢复可选中：外壳禁选是为了压掉聚焦时的误选中，正文仍需支持拖选复制
        user-select: text;
    }

    &__footer {
        display: flex;
        align-items: center;
        justify-content: flex-end;
        gap: 12px;
    }
}

@keyframes animal-modal-fade-in {
    from {
        opacity: 0;
    }
    to {
        opacity: 1;
    }
}

@keyframes animal-modal-zoom-in {
    from {
        opacity: 0;
        transform: scale(0.92);
    }
    to {
        opacity: 1;
        transform: scale(1);
    }
}
</style>
