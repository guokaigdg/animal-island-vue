<script setup lang="ts">
import { computed, getCurrentInstance, useAttrs } from 'vue';
import type { TagColor, TagSize, TagVariant } from './types';

defineOptions({ inheritAttrs: false });

interface Props {
    size?: TagSize;
    variant?: TagVariant;
    color?: TagColor;
    closable?: boolean;
    disabled?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
    size: 'medium',
    variant: 'soft',
    color: 'default',
    closable: false,
    disabled: false,
});

const emit = defineEmits<{
    (e: 'click', event: MouseEvent): void;
    (e: 'close', event: MouseEvent): void;
}>();

defineSlots<{ default?: () => unknown }>();

const attrs = useAttrs();
const instance = getCurrentInstance();

// React derives `isInteractive` from the presence of the `onClick` callback prop.
// In Vue that callback is registered as a `click` emit listener, so we read it
// from the vnode props (it is removed from `attrs` once declared in emits).
const isInteractive = computed(
    () => !!(instance?.vnode.props as Record<string, unknown> | undefined)?.onClick && !props.disabled
);

function handleClick(event: MouseEvent) {
    if (props.disabled) return;
    emit('click', event);
}

function handleKeydown(event: KeyboardEvent) {
    if (!isInteractive.value) return;
    if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        emit('click', event as unknown as MouseEvent);
    }
}

function handleClose(event: MouseEvent) {
    event.stopPropagation();
    if (props.disabled) return;
    emit('close', event);
}
</script>

<template>
    <span
        class="animal-tag"
        :class="[
            attrs.class,
            `animal-tag--${size}`,
            `animal-tag--${variant}`,
            color !== 'default' ? [`animal-tag--${color}`, 'animal-tag--colored'] : [],
            {
                'animal-tag--disabled': disabled,
                'animal-tag--clickable': isInteractive,
            },
        ]"
        :style="attrs.style"
        :role="isInteractive ? 'button' : undefined"
        :tabindex="isInteractive ? 0 : undefined"
        @click="handleClick"
        @keydown="handleKeydown"
    >
        <span class="animal-tag__text">
            <slot />
        </span>
        <button
            v-if="closable"
            type="button"
            class="animal-tag__close"
            aria-label="close"
            :disabled="disabled"
            @click="handleClose"
        >
            ×
        </button>
    </span>
</template>

<style lang="less" scoped>
@import '@/styles/variables.less';

.animal-tag {
    box-sizing: border-box;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    line-height: 1;
    font-family: inherit;
    font-weight: 600;
    border-radius: 999px;
    border: 1.5px solid transparent;
    transition: all 0.2s ease;
    user-select: none;
    white-space: nowrap;

    // ---------- Size ----------
    &--small {
        height: 24px;
        padding: 0 10px;
        font-size: 12px;
    }
    &--medium {
        height: 32px;
        padding: 0 12px;
        font-size: 14px;
    }
    &--large {
        height: 40px;
        padding: 0 16px;
        font-size: 16px;
    }

    // ---------- Variant ----------
    &--solid {
        background: var(--animal-tag-background);
        color: var(--animal-tag-text);
        border-color: var(--animal-border-color-strong);
    }
    &--outlined {
        background: transparent;
        color: var(--animal-tag-text);
        border-color: var(--animal-tag-border-color);
    }
    &--dashed {
        background: transparent;
        color: var(--animal-tag-text);
        border-style: dashed;
        border-color: var(--animal-tag-border-color);
    }
    &--soft {
        background: var(--animal-tag-soft-bg-default);
        color: var(--animal-tag-text);
        border-color: transparent;
    }

    // ---------- Color tokens ----------
    &--app-pink {
        --animal-tag-color: #f8a6b2;
        --animal-tag-soft-bg: color-mix(in srgb, #fce4ec, var(--animal-bg-color) var(--animal-pattern-tint));
        --animal-tag-soft-text: color-mix(in srgb, #c2185b, var(--animal-text-color) var(--animal-pattern-text-tint));
    }
    &--purple {
        --animal-tag-color: #b77dee;
        --animal-tag-soft-bg: color-mix(in srgb, #f3e5f5, var(--animal-bg-color) var(--animal-pattern-tint));
        --animal-tag-soft-text: color-mix(in srgb, #7b1fa2, var(--animal-text-color) var(--animal-pattern-text-tint));
    }
    &--app-blue {
        --animal-tag-color: #889df0;
        --animal-tag-soft-bg: color-mix(in srgb, #e6f0ff, var(--animal-bg-color) var(--animal-pattern-tint));
        --animal-tag-soft-text: color-mix(in srgb, #1565c0, var(--animal-text-color) var(--animal-pattern-text-tint));
    }
    &--app-yellow {
        --animal-tag-color: #f7cd67;
        --animal-tag-soft-bg: color-mix(in srgb, #fff8e1, var(--animal-bg-color) var(--animal-pattern-tint));
        --animal-tag-soft-text: color-mix(in srgb, #f9a825, var(--animal-text-color) var(--animal-pattern-text-tint));
    }
    &--app-orange {
        --animal-tag-color: #e59266;
        --animal-tag-soft-bg: color-mix(in srgb, #fff3e0, var(--animal-bg-color) var(--animal-pattern-tint));
        --animal-tag-soft-text: color-mix(in srgb, #e65100, var(--animal-text-color) var(--animal-pattern-text-tint));
    }
    &--app-teal {
        --animal-tag-color: #82d5bb;
        --animal-tag-soft-bg: color-mix(in srgb, #e0f2f1, var(--animal-bg-color) var(--animal-pattern-tint));
        --animal-tag-soft-text: color-mix(in srgb, #00695c, var(--animal-text-color) var(--animal-pattern-text-tint));
    }
    &--app-green {
        --animal-tag-color: #8ac68a;
        --animal-tag-soft-bg: color-mix(in srgb, #e8f5e9, var(--animal-bg-color) var(--animal-pattern-tint));
        --animal-tag-soft-text: color-mix(in srgb, #2e7d32, var(--animal-text-color) var(--animal-pattern-text-tint));
    }
    &--app-red {
        --animal-tag-color: #fc736d;
        --animal-tag-soft-bg: color-mix(in srgb, #ffebee, var(--animal-bg-color) var(--animal-pattern-tint));
        --animal-tag-soft-text: color-mix(in srgb, #c62828, var(--animal-text-color) var(--animal-pattern-text-tint));
    }
    &--lime-green {
        --animal-tag-color: #d1da49;
        --animal-tag-soft-bg: color-mix(in srgb, #f1f8e9, var(--animal-bg-color) var(--animal-pattern-tint));
        --animal-tag-soft-text: color-mix(in srgb, #558b2f, var(--animal-text-color) var(--animal-pattern-text-tint));
    }
    &--yellow-green {
        --animal-tag-color: #ecdf52;
        --animal-tag-soft-bg: color-mix(in srgb, #f9fbe7, var(--animal-bg-color) var(--animal-pattern-tint));
        --animal-tag-soft-text: color-mix(in srgb, #827717, var(--animal-text-color) var(--animal-pattern-text-tint));
    }
    &--brown {
        --animal-tag-color: #9a835a;
        --animal-tag-soft-bg: color-mix(in srgb, #efebe9, var(--animal-bg-color) var(--animal-pattern-tint));
        --animal-tag-soft-text: color-mix(in srgb, #4e342e, var(--animal-text-color) var(--animal-pattern-text-tint));
    }
    &--warm-peach-pink {
        --animal-tag-color: #e18c6f;
        --animal-tag-soft-bg: color-mix(in srgb, #fbe9e7, var(--animal-bg-color) var(--animal-pattern-tint));
        --animal-tag-soft-text: color-mix(in srgb, #bf360c, var(--animal-text-color) var(--animal-pattern-text-tint));
    }

    // ---------- Color applied per variant ----------
    &--colored.animal-tag--solid {
        background: var(--animal-tag-color);
        border-color: var(--animal-tag-color);
        color: var(--animal-text-on-accent);
    }
    &--colored.animal-tag--outlined {
        color: color-mix(in srgb, var(--animal-tag-color), var(--animal-tag-soft-text) var(--animal-pattern-text-tint));
        border-color: var(--animal-tag-color);
        background: transparent;
    }
    &--colored.animal-tag--dashed {
        color: color-mix(in srgb, var(--animal-tag-color), var(--animal-tag-soft-text) var(--animal-pattern-text-tint));
        border-color: var(--animal-tag-color);
        background: transparent;
    }
    &--colored.animal-tag--soft {
        background: var(--animal-tag-soft-bg);
        color: var(--animal-tag-soft-text);
        border-color: transparent;
    }

    // ---------- Text ----------
    &__text {
        color: inherit;
    }

    // ---------- Close button ----------
    &__close {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        margin-left: 2px;
        margin-right: -4px;
        width: 16px;
        height: 16px;
        padding: 0;
        border: none;
        background: rgb(149 143 143 / 8%);
        color: inherit;
        font-size: 14px;
        line-height: 1;
        border-radius: 50%;
        cursor: pointer;
        transition: background 0.15s ease;

        &:hover {
            background: rgba(0, 0, 0, 0.18);
        }
        &:disabled {
            cursor: not-allowed;
            opacity: 0.5;
        }
    }

    // ---------- Interactive ----------
    &--clickable {
        cursor: pointer;

        &:hover {
            transform: translateY(-1px);
            box-shadow: 0 2px 6px rgba(61, 52, 40, 0.12);
        }
        &:active {
            transform: translateY(0);
        }
        &:focus-visible {
            outline: 2px solid var(--animal-focus-yellow, var(--animal-focus-warning));
            outline-offset: 2px;
        }
    }

    // ---------- Disabled ----------
    &--disabled {
        opacity: 0.5;
        cursor: not-allowed;
        pointer-events: none;
    }
}
</style>
