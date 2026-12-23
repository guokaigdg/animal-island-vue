<script setup lang="ts">
import { computed, ref, useAttrs } from 'vue';
import type { SwitchSize } from './types';

const attrs = useAttrs();

interface Props {
    /** 是否选中（受控，对应 v-model） */
    modelValue?: boolean;
    /** 是否选中（受控，React `checked` prop 的别名） */
    checked?: boolean;
    /** 默认是否选中（非受控初始值） */
    defaultChecked?: boolean;
    /** 尺寸 */
    size?: SwitchSize;
    /** 禁用 */
    disabled?: boolean;
    /** 加载状态 */
    loading?: boolean;
    /** 选中时文案 */
    checkedChildren?: string | number;
    /** 未选中时文案 */
    unCheckedChildren?: string | number;
}

const props = withDefaults(defineProps<Props>(), {
    // 显式给出 undefined 默认值，关闭 Vue 对 Boolean 类型的「缺省即 false」转换，
    // 否则未传 checked 时会被转成 false，导致非受控/受控判断永远走受控分支。
    modelValue: undefined,
    checked: undefined,
    defaultChecked: false,
    size: 'default',
    disabled: false,
    loading: false,
});

const emit = defineEmits<{
    (e: 'update:modelValue', value: boolean): void;
    (e: 'change', value: boolean): void;
}>();

defineSlots<{
    checked?: () => unknown;
    unchecked?: () => unknown;
}>();

const innerChecked = ref(props.defaultChecked);
// 受控判断：React 的 `checked` 与 Vue 的 `modelValue` 均可作为受控值，checked 优先
const isControlled = computed(() => props.checked !== undefined || props.modelValue !== undefined);
const isChecked = computed(() => {
    if (props.checked !== undefined) return props.checked;
    if (props.modelValue !== undefined) return props.modelValue;
    return innerChecked.value;
});

function handleClick() {
    if (props.disabled || props.loading) return;
    const next = !isChecked.value;
    if (!isControlled.value) innerChecked.value = next;
    emit('update:modelValue', next);
    emit('change', next);
}

function handleKeyDown(e: KeyboardEvent) {
    if (props.disabled || props.loading) return;
    if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        handleClick();
    }
}
</script>

<template>
    <button
        type="button"
        role="switch"
        :aria-checked="isChecked"
        :aria-busy="loading || undefined"
        :disabled="disabled"
        class="animal-switch"
        :class="{
            'animal-switch--checked': isChecked,
            'animal-switch--small': size === 'small',
            'animal-switch--disabled': disabled,
            'animal-switch--loading': loading,
        }"
        v-bind="attrs"
        @click="handleClick"
        @keydown="handleKeyDown"
    >
        <span class="animal-switch__handle">
            <span v-if="loading" class="animal-switch__spinner" />
        </span>
        <span class="animal-switch__inner">
            <template v-if="isChecked">
                <template v-if="checkedChildren !== undefined">{{ checkedChildren }}</template>
                <slot v-else name="checked" />
            </template>
            <template v-else>
                <template v-if="unCheckedChildren !== undefined">{{ unCheckedChildren }}</template>
                <slot v-else name="unchecked" />
            </template>
        </span>
    </button>
</template>

<style lang="less" scoped>
@import '@/styles/variables.less';

.animal-switch {
    position: relative;
    display: inline-flex;
    align-items: center;
    min-width: 52px;
    height: 28px;
    padding: 0;
    background: var(--animal-switch-track);
    border: 2.5px solid @shadow-soft-hover;
    border-radius: 50px;
    cursor: pointer;
    transition: all @motion-duration-base @motion-ease;
    outline: none;
    box-shadow: inset 0 2px 4px rgba(114, 93, 66, 0.15);

    &:hover:not(.animal-switch--disabled) {
        border-color: @shadow-soft-strong;
    }
    &:focus-visible {
        outline: 2px solid var(--animal-focus);
        outline-offset: 2px;
    }

    &__handle {
        position: absolute;
        top: 50%;
        transform: translateY(-50%);
        left: 2px;
        width: 21px;
        height: 21px;
        background: var(--animal-bg-container);
        border: 2.5px solid @shadow-soft-hover;
        border-radius: 50%;
        transition: all @motion-duration-base @motion-ease;
        display: flex;
        align-items: center;
        justify-content: center;
    }

    &__inner {
        display: block;
        padding: 0 8px 0 28px;
        font-size: 11px;
        font-weight: 700;
        color: var(--animal-switch-color);
        white-space: nowrap;
        line-height: 1;
        text-shadow: 0 1px 1px rgba(0, 0, 0, 0.1);
        letter-spacing: 0.02em;
    }

    &__spinner {
        display: inline-block;
        width: 11px;
        height: 11px;
        border: 2px solid @shadow-soft-strong;
        border-right-color: transparent;
        border-radius: 50%;
        animation: animal-switch-spin 0.6s linear infinite;
    }

    // ---------- Checked ----------
    &--checked {
        background: var(--animal-switch-checked-track);
        border-color: @success-color;
        box-shadow: inset 0 2px 4px rgba(90, 158, 30, 0.2);

        &:hover:not(.animal-switch--disabled) {
            border-color: @success-color-active;
            background: var(--animal-switch-checked-hover);
        }

        .animal-switch__handle {
            left: calc(100% - 24px);
            border-color: @success-color;
        }
        .animal-switch__inner {
            padding: 0 28px 0 8px;
            color: var(--animal-switch-checked-color);
        }
        .animal-switch__spinner {
            border-color: @success-color;
            border-right-color: transparent;
        }
    }

    // ---------- Size: small ----------
    &--small {
        min-width: 38px;
        height: 20px;

        .animal-switch__handle {
            width: 14px;
            height: 14px;
            left: 1px;
        }
        &.animal-switch--checked .animal-switch__handle {
            left: calc(100% - 16px);
        }
        .animal-switch__inner {
            padding: 0 6px 0 20px;
            font-size: 9px;
        }
        &.animal-switch--checked .animal-switch__inner {
            padding: 0 20px 0 6px;
        }
    }

    // ---------- Disabled ----------
    &--disabled {
        cursor: not-allowed;
        opacity: 0.5;
    }

    // ---------- Loading ----------
    &--loading {
        pointer-events: none;
        opacity: 0.7;
    }
}

@keyframes animal-switch-spin {
    to {
        transform: rotate(360deg);
    }
}
</style>
