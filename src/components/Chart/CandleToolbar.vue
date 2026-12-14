<script setup lang="ts">
import { Button } from '../Button';
import { Switch } from '../Switch';
import { CANDLE_FEATURES } from './interaction';
import type { ChartCandleFeature } from './types';

const props = defineProps<{
    /** 当前启用的 K 线工具 */
    features: readonly ChartCandleFeature[];
}>();

const emit = defineEmits<{ change: [features: ChartCandleFeature[]] }>();

const labels: Record<ChartCandleFeature, string> = {
    volume: '成交量',
    movingAverage: 'MA5 均线',
    drawing: '划线',
};

/** 全部工具都开启时高级模式为选中态。 */
function advancedChecked() {
    return CANDLE_FEATURES.every((feature) => props.features.includes(feature));
}

function toggleAdvanced(checked: boolean) {
    emit('change', checked ? [...CANDLE_FEATURES] : []);
}

function toggleFeature(feature: ChartCandleFeature) {
    emit(
        'change',
        props.features.includes(feature)
            ? props.features.filter((item) => item !== feature)
            : [...props.features, feature]
    );
}
</script>

<template>
    <div class="animal-chart__candle-toolbar" role="group" aria-label="K 线工具">
        <label class="animal-chart__advanced-switch">
            高级模式
            <Switch size="small" aria-label="高级模式" :checked="advancedChecked()" @change="toggleAdvanced" />
        </label>
        <div class="animal-chart__feature-group">
            <Button
                v-for="feature in CANDLE_FEATURES"
                :key="feature"
                size="small"
                class="animal-chart__feature-toggle"
                :aria-pressed="props.features.includes(feature)"
                @click="toggleFeature(feature)"
            >
                {{ labels[feature] }}
            </Button>
        </div>
        <slot />
    </div>
</template>
