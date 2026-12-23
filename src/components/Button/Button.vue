<script setup lang="ts">
import type { ButtonHTMLType, ButtonSize, ButtonType } from './types';

interface Props {
    type?: ButtonType;
    size?: ButtonSize;
    danger?: boolean;
    ghost?: boolean;
    block?: boolean;
    loading?: boolean;
    disabled?: boolean;
    htmlType?: ButtonHTMLType;
    icon?: string;
}

withDefaults(defineProps<Props>(), {
    type: 'default',
    size: 'middle',
    danger: false,
    ghost: false,
    block: false,
    loading: false,
    disabled: false,
    htmlType: 'button',
});

defineEmits<{ (e: 'click', event: MouseEvent): void }>();
defineSlots<{ default?: () => unknown; icon?: () => unknown }>();
</script>

<template>
    <button
        :type="htmlType"
        :disabled="disabled"
        class="animal-btn"
        :class="[
            `animal-btn--${size}`,
            `animal-btn--${type}`,
            {
                'animal-btn--danger': danger,
                'animal-btn--ghost': ghost,
                'animal-btn--block': block,
                'animal-btn--loading': loading,
            },
        ]"
        @click="$emit('click', $event)"
    >
        <span v-if="icon" class="animal-btn__icon">{{ icon }}</span>
        <span v-else-if="$slots.icon" class="animal-btn__icon">
            <slot name="icon" />
        </span>
        <span v-if="$slots.default"><slot /></span>
    </button>
</template>

<style lang="less" scoped>
@import '@/styles/variables.less';

.animal-btn {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: @spacing-sm;
    font-family: @font-family;
    font-weight: 600;
    white-space: nowrap;
    cursor: pointer;
    border: @border-width solid transparent;
    border-radius: 50px;
    transition: all @motion-duration-base @motion-ease;
    user-select: none;
    outline: none;
    line-height: 1;
    letter-spacing: 0.02em;
    box-shadow: @shadow-sm;

    &:focus-visible {
        outline: 2px solid var(--animal-focus-primary);
        outline-offset: 2px;
    }

    &:disabled {
        cursor: not-allowed;
        opacity: 0.5;
        box-shadow: none;
    }

    // ---------- Size ----------
    &--small {
        height: @height-sm;
        padding: 0 @spacing-lg;
        font-size: @font-size-sm;
        border-radius: @border-radius-sm;
    }
    &--middle {
        height: 45px;
        padding: 0 20px;
        font-size: @font-size-base;
    }
    &--large {
        height: @height-lg;
        padding: 0 32px;
        font-size: @font-size-lg;
        border-radius: @border-radius-lg;
    }

    // ---------- Type: default ----------
    &--default {
        color: var(--animal-button-color);
        background: var(--animal-button-background);
        border-color: var(--animal-button-border-color);

        &:hover:not(:disabled) {
            color: var(--animal-primary-color-text);
            border-color: var(--animal-button-border-hover);
            box-shadow: @shadow-base;
            transform: translateY(-1px);
        }
        &:active:not(:disabled) {
            color: var(--animal-button-text-active);
            border-color: var(--animal-button-border-active);
            transform: translateY(0);
            box-shadow: @shadow-sm;
        }
    }

    // ---------- Type: primary ----------
    &--primary {
        color: var(--animal-button-primary-color);
        background: var(--animal-button-primary-bg);
        border-color: var(--animal-button-primary-bg);
        box-shadow: 0 5px 0 0 var(--animal-button-primary-shadow);

        // Keep the primary border's original specificity for danger and loading combinations.
        &:where(.animal-btn--ghost) {
            border-color: var(--animal-button-ghost-border);
        }

        &:hover:not(:disabled) {
            transform: translateY(-1px);
            box-shadow: 0 6px 0 0 var(--animal-button-primary-shadow);
        }
        &:active:not(:disabled) {
            transform: translateY(2px);
            box-shadow: 0 1px 0 0 var(--animal-button-primary-shadow);
        }
    }

    // ---------- Type: dashed ----------
    &--dashed {
        color: var(--animal-button-color);
        background: var(--animal-button-background);
        border-color: var(--animal-button-border-color);
        border-style: dashed;

        &:hover:not(:disabled) {
            color: var(--animal-primary-color-text);
            border-color: var(--animal-button-border-hover);
            transform: translateY(-1px);
        }
        &:active:not(:disabled) {
            color: var(--animal-button-text-active);
            border-color: var(--animal-button-border-active);
            transform: translateY(0);
        }
    }

    // ---------- Type: text ----------
    &--text {
        color: var(--animal-button-color);
        background: transparent;
        border-color: transparent;
        box-shadow: none;

        &:hover:not(:disabled) {
            background: @bg-color-secondary;
        }
        &:active:not(:disabled) {
            background: @bg-color-secondary-active;
        }
    }

    // ---------- Type: link ----------
    &--link {
        color: var(--animal-primary-color-text);
        background: transparent;
        border-color: transparent;
        box-shadow: none;

        &:hover:not(:disabled) {
            color: var(--animal-button-text-hover);
            opacity: 0.85;
        }
        &:active:not(:disabled) {
            color: var(--animal-button-text-active);
        }
    }

    // ---------- Danger ----------
    &--danger.animal-btn--primary {
        color: var(--animal-btn-danger-foreground, @text-on-error);
        background: @error-color;
        border-color: @error-color;
        box-shadow: 0 5px 0 0 @error-color-active;

        &:hover:not(:disabled) {
            --animal-btn-danger-foreground: var(--animal-text-on-error-hover);
            background: @error-color-hover;
            border-color: @error-color-hover;
            box-shadow: 0 6px 0 0 @error-color-active;
        }
        &:active:not(:disabled) {
            --animal-btn-danger-foreground: var(--animal-text-on-error-active);
            background: @error-color-active;
            border-color: @error-color-active;
            box-shadow: 0 1px 0 0 @error-color-active;
        }
    }
    &--danger.animal-btn--default,
    &--danger.animal-btn--dashed {
        color: var(--animal-error-color-text);
        border-color: @error-color;

        &:hover:not(:disabled) {
            color: var(--animal-error-color-text);
            border-color: @error-color-hover;
        }
        &:active:not(:disabled) {
            color: var(--animal-error-color-text);
            border-color: @error-color-active;
        }
    }
    &--danger.animal-btn--text,
    &--danger.animal-btn--link {
        color: var(--animal-error-color-text);
        &:hover:not(:disabled),
        &:active:not(:disabled) {
            color: var(--animal-button-danger-text-active);
        }
    }

    // ---------- Ghost ----------
    &--ghost {
        background: transparent;
        box-shadow: none;
    }
    &--ghost.animal-btn--primary {
        color: var(--animal-primary-color-text);
        background: transparent;
        box-shadow: none;

        &:hover:not(:disabled) {
            color: var(--animal-button-text-hover);
            border-color: @primary-color-hover;
            background: @primary-color-bg;
        }
    }

    // ---------- Block ----------
    &--block {
        display: flex;
        width: 100%;
    }

    // ---------- Loading ----------
    &--loading {
        cursor: default;
        pointer-events: none;
        box-shadow: none;
        background: var(--animal-button-loading-bg);
        border: 4px solid var(--animal-button-loading-border);
        color: var(--animal-text-on-primary);
        background-image: repeating-linear-gradient(
            -45deg,
            var(--animal-button-loading-bg),
            var(--animal-button-loading-bg) 10px,
            var(--animal-button-loading-stripe) 10px,
            var(--animal-button-loading-stripe) 20px
        );
        background-size: 28.28px 28.28px;
        animation: animal-btn-loading 1s linear infinite;
    }

    &__icon {
        color: var(--animal-button-icon-foreground);
        display: inline-flex;
        align-items: center;
    }
}

@keyframes animal-btn-loading {
    0% {
        background-position: 0 0;
    }
    100% {
        background-position: -28.28px 0;
    }
}
</style>
