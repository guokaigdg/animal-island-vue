<script setup lang="ts">
import { computed, ref, useAttrs, watch } from 'vue';
import type { TabItem } from './types';

const attrs = useAttrs();

interface Props {
    /** 标签页配置列表 */
    items: TabItem[];
    /** 当前激活标签 (v-model) — 受控 */
    modelValue?: string;
    /** 当前激活标签 — 受控，对应 React 同名属性（优先级高于 modelValue） */
    activeKey?: string;
    /** 默认激活标签（非受控） */
    defaultActiveKey?: string;
    /** 是否启用叶子摆动动画 */
    leafAnimation?: boolean;
    /** 是否显示选中状态阴影 */
    shadow?: boolean;
    /** 无可见标题时给 tablist 一个无障碍标签 */
    ariaLabel?: string;
}

const props = withDefaults(defineProps<Props>(), {
    leafAnimation: true,
    shadow: true,
});

const emit = defineEmits<{
    (e: 'update:modelValue', key: string): void;
    (e: 'change', key: string): void;
}>();

defineSlots<Record<string, (scope: { item: TabItem }) => unknown>>();

// 内部 state，仅在非受控（未传 modelValue）时使用
const internalKey = ref<string>(props.defaultActiveKey ?? props.items[0]?.key ?? '');

const activeKey = computed(() =>
    props.activeKey !== undefined
        ? props.activeKey
        : props.modelValue !== undefined
          ? props.modelValue
          : internalKey.value
);
const activeItem = computed(() => props.items.find((i) => i.key === activeKey.value));

// ARIA 关联 id
const idBase = `animal-tabs-${Math.random().toString(36).slice(2, 10)}`;
const tabId = (k: string) => `${idBase}-tab-${k}`;
const panelId = (k: string) => `${idBase}-panel-${k}`;

const tabRefs = new Map<string, HTMLButtonElement>();

function setTabRef(key: string, el: Element | unknown) {
    if (el instanceof HTMLButtonElement) {
        tabRefs.set(key, el);
    } else {
        tabRefs.delete(key);
    }
}

function focusTab(key: string) {
    tabRefs.get(key)?.focus();
}

function handleKeyDown(e: KeyboardEvent) {
    const { key } = e;
    if (key !== 'ArrowRight' && key !== 'ArrowLeft' && key !== 'Home' && key !== 'End') {
        return;
    }
    e.preventDefault();
    const idx = props.items.findIndex((i) => i.key === activeKey.value);
    if (idx < 0) return;
    let nextIdx = idx;
    if (key === 'ArrowRight') nextIdx = (idx + 1) % props.items.length;
    else if (key === 'ArrowLeft') nextIdx = (idx - 1 + props.items.length) % props.items.length;
    else if (key === 'Home') nextIdx = 0;
    else if (key === 'End') nextIdx = props.items.length - 1;
    const nextKey = props.items[nextIdx].key;
    handleClick(nextKey);
    focusTab(nextKey);
}

watch(
    () => props.items,
    (list) => {
        if (props.activeKey !== undefined || props.modelValue !== undefined) return;
        if (!list.find((i) => i.key === internalKey.value)) {
            internalKey.value = list[0]?.key ?? '';
        }
    }
);

function handleClick(key: string) {
    if (props.activeKey === undefined && props.modelValue === undefined) {
        internalKey.value = key;
    }
    emit('update:modelValue', key);
    emit('change', key);
}
</script>

<template>
    <div class="animal-tabs" v-bind="attrs">
        <div
            class="animal-tabs__list"
            role="tablist"
            :aria-label="ariaLabel"
            aria-orientation="horizontal"
            @keydown="handleKeyDown"
        >
            <button
                v-for="item in items"
                :id="tabId(item.key)"
                :key="item.key"
                :ref="(el) => setTabRef(item.key, el)"
                type="button"
                class="animal-tabs__item"
                :class="{
                    'animal-tabs__item--active': item.key === activeKey,
                    'animal-tabs__item--active-shadow': shadow && item.key === activeKey,
                }"
                role="tab"
                :aria-selected="item.key === activeKey"
                :aria-controls="panelId(item.key)"
                :tabindex="item.key === activeKey ? 0 : -1"
                @click="handleClick(item.key)"
            >
                <span class="animal-tabs__icon" aria-hidden="true">
                    {{ item.key === activeKey ? '●' : '○' }}
                </span>
                <span class="animal-tabs__label">{{ item.label }}</span>
                <span
                    v-if="item.key === activeKey"
                    aria-hidden="true"
                    class="animal-tabs__leaf"
                    :class="{ 'animal-tabs__leaf--static': !leafAnimation }"
                ></span>
            </button>
        </div>
        <div
            :id="activeItem ? panelId(activeItem.key) : undefined"
            class="animal-tabs__content"
            role="tabpanel"
            :aria-labelledby="activeItem ? tabId(activeItem.key) : undefined"
            tabindex="0"
        >
            <div class="animal-tabs__inner">
                <component :is="activeItem.children" v-if="activeItem?.children" />
                <slot v-else-if="activeItem" :name="activeItem.key" :item="activeItem" />
            </div>
        </div>
    </div>
</template>

<style lang="less" scoped>
@import '@/styles/variables.less';

.animal-tabs {
    background: var(--animal-tabs-background);
    border-radius: @border-radius-lg;
    border: @border-width solid @border-color-light;
    overflow: hidden;

    &__list {
        display: flex;
        gap: @spacing-xs;
        padding: @spacing-lg;
        background: var(--animal-tabs-nav-bg);
        border-bottom: 2px solid @border-color-light;
    }

    &__item {
        position: relative;
        display: flex;
        align-items: center;
        gap: @spacing-sm;
        padding: @spacing-sm @spacing-lg;
        background: transparent;
        border: none;
        border-radius: @border-radius-lg;
        cursor: pointer;
        font-family: @font-family;
        font-size: @font-size-base;
        font-weight: 500;
        color: @text-color;
        transition: all @motion-duration-base @motion-ease;

        &:hover {
            background: var(--animal-tabs-hover-bg);
            color: @text-color;
        }

        &--active,
        &--active:hover {
            background: var(--animal-tabs-active-bg);
            color: var(--animal-tabs-active-color);
            font-weight: 600;
            border-radius: @border-radius-lg;
        }

        // 选中状态的文字和图标与主色背景成对设置。
        &--active .animal-tabs__label {
            color: var(--animal-tabs-active-color);
        }
        &--active .animal-tabs__icon {
            color: var(--animal-tabs-active-icon);
        }

        &--active-shadow {
            box-shadow: 0 3px 0 0 @shadow-color-light;
        }
    }

    &__icon {
        font-size: 10px;
        transition: transform @motion-duration-base @motion-ease;

        .animal-tabs__item--active & {
            transform: scale(1.2);
        }
    }

    &__label {
        position: relative;
        color: inherit;
    }

    &__leaf {
        position: absolute;
        right: -4px;
        top: -4px;
        width: 10px;
        height: 10px;
        border-radius: 50%;
        background: #ffd166;
        box-shadow: 0 0 0 2px var(--animal-tabs-dot-border);
        animation: animal-tabs-leaf-wiggle 2s ease-in-out infinite;

        &--static {
            animation: none;
        }
    }

    &__content {
        min-height: 60px;
        padding: @spacing-xl;
        animation: animal-tabs-fade-in 0.25s ease;
    }

    &__inner {
        min-height: 40px;
        color: @text-color-secondary;
        font-size: @font-size-base;
        line-height: @line-height-base;
    }
}

@keyframes animal-tabs-leaf-wiggle {
    0%,
    100% {
        transform: rotate(0deg);
    }
    25% {
        transform: rotate(-10deg);
    }
    75% {
        transform: rotate(10deg);
    }
}

@keyframes animal-tabs-fade-in {
    from {
        opacity: 0;
        transform: translateY(4px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
}
</style>
