<script setup lang="ts">
import type { CardColor, CardPattern, CardType } from './types';

interface Props {
    type?: CardType;
    color?: CardColor;
    pattern?: CardPattern;
    hoverable?: boolean;
}

withDefaults(defineProps<Props>(), {
    type: 'default',
    color: 'default',
    pattern: 'none',
    hoverable: false,
});

defineSlots<{ default?: () => unknown }>();
</script>

<template>
    <div
        class="animal-card"
        :class="[
            `animal-card--${type}`,
            `animal-card--color-${color}`,
            pattern !== 'none' && `animal-card--pattern-${pattern}`,
            hoverable && 'animal-card--hoverable',
        ]"
    >
        <slot />
    </div>
</template>

<style lang="less" scoped>
@import '@/styles/variables.less';

.animal-card {
    font-weight: 500;
    transition: all 0.3s ease;

    // ---------- Type ----------
    &--default {
        border-radius: calc(var(--animal-border-radius-base) + 2px);
        padding: 16px 24px;
        background: var(--animal-card-background);
        color: var(--animal-card-color);
        // hover 效果默认关闭；通过 .animal-card--hoverable 启用
    }
    &--dashed {
        border-radius: calc(var(--animal-border-radius-base) + 2px);
        padding: 16px 24px;
        border: 2px dashed var(--animal-card-border-color);
        background: var(--animal-card-dashed-bg);
        color: var(--animal-text-color);
        box-shadow: none;
    }

    // ---------- Color ----------
    // 默认色背景已挂载在 --default 上，避免复合选择器覆盖花纹样式
    &--color-app-pink {
        background: #f8a6b2;
        color: var(--animal-text-on-accent);
    }
    &--color-purple {
        background: #b77dee;
        color: var(--animal-text-on-accent);
    }
    &--color-app-blue {
        background: #889df0;
        color: var(--animal-text-on-accent);
    }
    &--color-app-yellow {
        background: #f7cd67;
        color: var(--animal-text-on-yellow);
    }
    &--color-app-orange {
        background: #e59266;
        color: var(--animal-text-on-accent);
    }
    &--color-app-teal {
        background: #82d5bb;
        color: var(--animal-text-on-accent);
    }
    &--color-app-green {
        background: #8ac68a;
        color: var(--animal-text-on-accent);
    }
    &--color-app-red {
        background: #fc736d;
        color: var(--animal-text-on-accent);
    }
    &--color-lime-green {
        background: #d1da49;
        color: var(--animal-text-on-lime);
    }
    &--color-yellow-green {
        background: #ecdf52;
        color: var(--animal-text-on-yellow);
    }
    &--color-brown {
        background: #9a835a;
        color: var(--animal-text-on-accent);
    }
    &--color-warm-peach-pink {
        background: #e18c6f;
        color: var(--animal-text-on-accent);
    }

    // ---------- Pattern ----------
    &--pattern-default {
        background:
            radial-gradient(circle, rgba(196, 184, 158, 0.15) 1.5px, transparent 1.5px),
            radial-gradient(circle, rgba(196, 184, 158, 0.1) 1px, transparent 1px), var(--animal-bg-container);
        background-size:
            28px 28px,
            14px 14px;
        background-position:
            0 0,
            7px 7px;
        border: 1.5px solid var(--animal-border-color-strong);
        color: color-mix(
            in srgb,
            var(--animal-text-color-container),
            var(--animal-text-color) var(--animal-pattern-text-tint)
        );
    }
    &--pattern-app-pink {
        background:
            radial-gradient(circle, rgba(248, 166, 178, 0.18) 1.5px, transparent 1.5px),
            radial-gradient(circle, rgba(255, 200, 210, 0.12) 1px, transparent 1px),
            color-mix(in srgb, #fde4e8, var(--animal-bg-color) var(--animal-pattern-tint));
        background-size:
            28px 28px,
            14px 14px;
        background-position:
            0 0,
            7px 7px;
        border: 1.5px solid #f8a6b2;
        color: color-mix(in srgb, #a85565, var(--animal-text-color) var(--animal-pattern-text-tint));
    }
    &--pattern-purple {
        background:
            radial-gradient(circle, rgba(183, 125, 238, 0.18) 1.5px, transparent 1.5px),
            radial-gradient(circle, rgba(220, 180, 255, 0.12) 1px, transparent 1px),
            color-mix(in srgb, #f0e8ff, var(--animal-bg-color) var(--animal-pattern-tint));
        background-size:
            28px 28px,
            14px 14px;
        background-position:
            0 0,
            7px 7px;
        border: 1.5px solid #b77dee;
        color: color-mix(in srgb, #6a3a9a, var(--animal-text-color) var(--animal-pattern-text-tint));
    }
    &--pattern-app-blue {
        background:
            radial-gradient(circle, rgba(136, 157, 240, 0.18) 1.5px, transparent 1.5px),
            radial-gradient(circle, rgba(180, 195, 255, 0.12) 1px, transparent 1px),
            color-mix(in srgb, #e8edff, var(--animal-bg-color) var(--animal-pattern-tint));
        background-size:
            28px 28px,
            14px 14px;
        background-position:
            0 0,
            7px 7px;
        border: 1.5px solid #889df0;
        color: color-mix(in srgb, #4a5a8a, var(--animal-text-color) var(--animal-pattern-text-tint));
    }
    &--pattern-app-yellow {
        background:
            radial-gradient(circle, rgba(247, 205, 103, 0.18) 1.5px, transparent 1.5px),
            radial-gradient(circle, rgba(255, 230, 160, 0.12) 1px, transparent 1px),
            color-mix(in srgb, #fff8e0, var(--animal-bg-color) var(--animal-pattern-tint));
        background-size:
            28px 28px,
            14px 14px;
        background-position:
            0 0,
            7px 7px;
        border: 1.5px solid #f7cd67;
        color: color-mix(in srgb, #7a6528, var(--animal-text-color) var(--animal-pattern-text-tint));
    }
    &--pattern-app-orange {
        background:
            radial-gradient(circle, rgba(229, 146, 102, 0.18) 1.5px, transparent 1.5px),
            radial-gradient(circle, rgba(255, 190, 150, 0.12) 1px, transparent 1px),
            color-mix(in srgb, #fff0e8, var(--animal-bg-color) var(--animal-pattern-tint));
        background-size:
            28px 28px,
            14px 14px;
        background-position:
            0 0,
            7px 7px;
        border: 1.5px solid #e59266;
        color: color-mix(in srgb, #8a4a2a, var(--animal-text-color) var(--animal-pattern-text-tint));
    }
    &--pattern-app-teal {
        background:
            radial-gradient(circle, rgba(130, 213, 187, 0.18) 1.5px, transparent 1.5px),
            radial-gradient(circle, rgba(170, 235, 210, 0.12) 1px, transparent 1px),
            color-mix(in srgb, #e8faf5, var(--animal-bg-color) var(--animal-pattern-tint));
        background-size:
            28px 28px,
            14px 14px;
        background-position:
            0 0,
            7px 7px;
        border: 1.5px solid #82d5bb;
        color: color-mix(in srgb, #2a6b5a, var(--animal-text-color) var(--animal-pattern-text-tint));
    }
    &--pattern-app-green {
        background:
            radial-gradient(circle, rgba(138, 198, 138, 0.18) 1.5px, transparent 1.5px),
            radial-gradient(circle, rgba(180, 220, 180, 0.12) 1px, transparent 1px),
            color-mix(in srgb, #e8f5e8, var(--animal-bg-color) var(--animal-pattern-tint));
        background-size:
            28px 28px,
            14px 14px;
        background-position:
            0 0,
            7px 7px;
        border: 1.5px solid #8ac68a;
        color: color-mix(in srgb, #3a6b3a, var(--animal-text-color) var(--animal-pattern-text-tint));
    }
    &--pattern-app-red {
        background:
            radial-gradient(circle, rgba(252, 115, 109, 0.18) 1.5px, transparent 1.5px),
            radial-gradient(circle, rgba(255, 160, 155, 0.12) 1px, transparent 1px),
            color-mix(in srgb, #ffe8e8, var(--animal-bg-color) var(--animal-pattern-tint));
        background-size:
            28px 28px,
            14px 14px;
        background-position:
            0 0,
            7px 7px;
        border: 1.5px solid #fc736d;
        color: color-mix(in srgb, #9a3a3a, var(--animal-text-color) var(--animal-pattern-text-tint));
    }
    &--pattern-lime-green {
        background:
            radial-gradient(circle, rgba(209, 218, 73, 0.18) 1.5px, transparent 1.5px),
            radial-gradient(circle, rgba(230, 240, 130, 0.12) 1px, transparent 1px),
            color-mix(in srgb, #f5f8e0, var(--animal-bg-color) var(--animal-pattern-tint));
        background-size:
            28px 28px,
            14px 14px;
        background-position:
            0 0,
            7px 7px;
        border: 1.5px solid #d1da49;
        color: color-mix(in srgb, #5a6b28, var(--animal-text-color) var(--animal-pattern-text-tint));
    }
    &--pattern-yellow-green {
        background:
            radial-gradient(circle, rgba(236, 223, 82, 0.18) 1.5px, transparent 1.5px),
            radial-gradient(circle, rgba(255, 245, 140, 0.12) 1px, transparent 1px),
            color-mix(in srgb, #fffde8, var(--animal-bg-color) var(--animal-pattern-tint));
        background-size:
            28px 28px,
            14px 14px;
        background-position:
            0 0,
            7px 7px;
        border: 1.5px solid #ecdf52;
        color: color-mix(in srgb, #6a5a28, var(--animal-text-color) var(--animal-pattern-text-tint));
    }
    &--pattern-brown {
        background:
            radial-gradient(circle, rgba(154, 131, 90, 0.18) 1.5px, transparent 1.5px),
            radial-gradient(circle, rgba(190, 165, 120, 0.12) 1px, transparent 1px),
            color-mix(in srgb, #f5f0e0, var(--animal-bg-color) var(--animal-pattern-tint));
        background-size:
            28px 28px,
            14px 14px;
        background-position:
            0 0,
            7px 7px;
        border: 1.5px solid #9a835a;
        color: color-mix(in srgb, #5a4a2a, var(--animal-text-color) var(--animal-pattern-text-tint));
    }
    &--pattern-warm-peach-pink {
        background:
            radial-gradient(circle, rgba(225, 140, 111, 0.18) 1.5px, transparent 1.5px),
            radial-gradient(circle, rgba(255, 185, 160, 0.12) 1px, transparent 1px),
            color-mix(in srgb, #fff0e8, var(--animal-bg-color) var(--animal-pattern-tint));
        background-size:
            28px 28px,
            14px 14px;
        background-position:
            0 0,
            7px 7px;
        border: 1.5px solid #e18c6f;
        color: color-mix(in srgb, #8a4a2a, var(--animal-text-color) var(--animal-pattern-text-tint));
    }
}

// ---------- Hoverable (opt-in) ----------
// 必须放在 .animal-card 块外，编译为顶层选择器 .animal-card--hoverable[data-v-xxx]；
// 嵌套在 .animal-card 内会被编译成后代选择器 .animal-card .animal-card--hoverable，
// 但 --hoverable class 就在 .animal-card 根元素上，永远不会是它的后代，规则不会命中。
.animal-card--hoverable {
    cursor: pointer;

    &:hover {
        transform: translateY(-2px);
    }
}
</style>
