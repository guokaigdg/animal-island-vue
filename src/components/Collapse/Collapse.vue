<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { FishIcon } from 'naive-icons-vue';

interface Props {
    question?: string;
    answer?: string;
    defaultExpanded?: boolean;
    expanded?: boolean;
    disabled?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
    expanded: undefined,
    defaultExpanded: false,
    disabled: false,
});

const emit = defineEmits<{
    (e: 'update:expanded', value: boolean): void;
    (e: 'change', value: boolean): void;
}>();

defineSlots<{
    question?: () => unknown;
    default?: () => unknown;
}>();

const isControlled = computed(() => props.expanded !== undefined);
const innerExpanded = ref(props.defaultExpanded);
const expandedState = computed(() => (isControlled.value ? !!props.expanded : innerExpanded.value));

const idBase = `animal-collapse-${Math.random().toString(36).slice(2, 10)}`;
const headerId = `${idBase}-header`;
const panelId = `${idBase}-panel`;

watch(
    () => props.expanded,
    (v) => {
        if (isControlled.value) innerExpanded.value = !!v;
    }
);

function toggle() {
    if (props.disabled) return;
    const next = !expandedState.value;
    if (!isControlled.value) innerExpanded.value = next;
    emit('update:expanded', next);
    emit('change', next);
}
</script>

<template>
    <div
        class="animal-collapse"
        :class="{
            'animal-collapse--expanded': expandedState,
            'animal-collapse--disabled': disabled,
        }"
    >
        <button
            :id="headerId"
            class="animal-collapse__header"
            :disabled="disabled"
            :aria-expanded="expandedState"
            :aria-controls="panelId"
            @click="toggle"
        >
            <span class="animal-collapse__icon">{{ expandedState ? '−' : '+' }}</span>
            <span class="animal-collapse__title">
                <slot name="question">{{ question }}</slot>
            </span>
            <span class="animal-collapse__fish" aria-hidden>
                <FishIcon :size="20" />
            </span>
        </button>
        <div
            :id="panelId"
            class="animal-collapse__panel"
            role="region"
            :aria-labelledby="headerId"
            :style="{ gridTemplateRows: expandedState ? '1fr' : '0fr' }"
        >
            <div class="animal-collapse__content">
                <slot>{{ answer }}</slot>
            </div>
        </div>
    </div>
</template>

<style lang="less" scoped>
@import '@/styles/variables.less';

.animal-collapse {
    position: relative;
    background: var(--animal-collapse-background);
    border-radius: @border-radius-base;
    border: @border-width solid @border-color;
    overflow: hidden;
    transition: border-color @motion-duration-base @motion-ease;
    margin-bottom: @spacing-md;

    &--disabled {
        opacity: 0.6;
        cursor: not-allowed;
    }

    &__header {
        display: flex;
        align-items: center;
        gap: @spacing-md;
        width: 100%;
        padding: @spacing-lg @spacing-xl;
        background: transparent;
        border: none;
        cursor: pointer;
        text-align: left;
        font-family: @font-family;

        &:disabled {
            cursor: not-allowed;
        }
    }

    &__icon {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 28px;
        height: 28px;
        background: @primary-color;
        color: var(--animal-text-on-primary);
        border-radius: 50%;
        font-size: 18px;
        font-weight: 700;
        line-height: 1;
        flex-shrink: 0;
        box-shadow: 0 2px 4px rgba(25, 200, 185, 0.3);
        transition:
            background-color @motion-duration-base @motion-ease,
            transform @motion-duration-base @motion-ease;
    }

    &__title {
        flex: 1;
        font-size: @font-size-lg;
        font-weight: 600;
        color: var(--animal-collapse-color);
        line-height: 1.35;
    }

    &__fish {
        display: inline-flex;
        opacity: 1;
        transition: transform @motion-duration-base @motion-ease;
    }

    &--expanded {
        .animal-collapse__icon {
            background: @primary-color-active;
            transform: rotate(180deg);
        }
        .animal-collapse__fish {
            transform: rotate(45deg);
        }
        .animal-collapse__content {
            padding-bottom: @spacing-xl;
        }
    }

    &__panel {
        display: grid;
        transition: grid-template-rows 0.3s @motion-ease;
        will-change: grid-template-rows;
    }

    &__content {
        overflow: hidden;
        padding: 0 @spacing-xl;
        color: @text-color-secondary;
        font-size: @font-size-base;
        line-height: 1.7;
        transition: padding @motion-duration-base @motion-ease;
    }
}
</style>
