<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useAttrs } from 'vue';
import { formatDate, getDefaultDateFormat } from './time';
import type { TimeLocale, TimeVariant } from './types';

const props = withDefaults(
    defineProps<{
        /** 展示变体，默认 default；game 为竖排 HUD 结构 */
        variant?: TimeVariant;
        /** 星期格式，支持 dayjs 核心 token（dddd / ddd / dd 等），默认 dddd */
        weekdayFormat?: string;
        /** 月日格式，支持 dayjs 核心 token（YYYY / MMM / M / D / dddd 等），缺省按 locale 取默认 */
        dateFormat?: string;
        /** 日期行语言，决定 dddd / MMM 输出的语言名，默认 en */
        locale?: TimeLocale;
    }>(),
    {
        variant: 'default',
        weekdayFormat: 'dddd',
        dateFormat: undefined,
        locale: 'en',
    }
);

const attrs = useAttrs();

/**
 * 初始为 null：服务端与客户端首帧都渲染 "--:--"，挂载后再写入真实时间。
 * 若在初始化时读取 new Date()，跨分钟 hydrate 会导致文本不一致（对齐 React）。
 */
const now = ref<Date | null>(null);
let timer: ReturnType<typeof setInterval> | null = null;

onMounted(() => {
    const tick = () => {
        now.value = new Date();
    };
    tick();
    timer = setInterval(tick, 1000);
});
onBeforeUnmount(() => {
    if (timer) clearInterval(timer);
});

function pad(value: number) {
    return String(value).padStart(2, '0');
}

const isGame = computed(() => props.variant === 'game');
const weekday = computed(() => (now.value ? formatDate(now.value, props.weekdayFormat, props.locale) : ''));
const monthDay = computed(() =>
    now.value ? formatDate(now.value, props.dateFormat ?? getDefaultDateFormat(props.locale), props.locale) : ''
);
const hour = computed(() => (now.value ? pad(now.value.getHours()) : '--'));
const minute = computed(() => (now.value ? pad(now.value.getMinutes()) : '--'));

const rootClass = computed(() => ['animal-time', isGame.value && 'animal-time--game'].filter(Boolean).join(' '));
</script>

<template>
    <div :class="rootClass" role="timer" aria-live="off" v-bind="attrs">
        <div class="animal-time__clock">
            {{ hour }}<span class="animal-time__colon">:</span>{{ minute }}
        </div>
        <template v-if="isGame">
            <div class="animal-time__divider" aria-hidden="true" />
            <div class="animal-time__game-date">
                <span class="animal-time__game-month-day">{{ monthDay }}</span>
                <span class="animal-time__game-weekday">{{ weekday }}</span>
            </div>
        </template>
        <div v-else class="animal-time__date">
            <span class="animal-time__weekday">{{ weekday }}</span>
            <span class="animal-time__dot" aria-hidden="true">·</span>
            <span class="animal-time__month-day">{{ monthDay }}</span>
        </div>
    </div>
</template>

<style lang="less" scoped>
@import '@/styles/variables.less';

// 实时时钟卡片：无边框软影面板 + 主色日期胶囊，纵向排布；CSS 变量可覆盖主题（对齐 React）。
.animal-time {
    display: inline-flex;
    flex-direction: column;
    align-items: center;
    gap: var(--animal-spacing-md, @spacing-md);
    box-sizing: border-box;
    width: fit-content;
    padding: 20px 32px 15px 32px;
    border-radius: 20px;
    background: var(--animal-bg-color, @bg-color);
    box-shadow: var(--animal-shadow-sm, @shadow-sm);
    font-family: var(--animal-font-family, @font-family);
    animation: animal-time-fade-in var(--animal-motion-duration-slow, @motion-duration-slow)
        var(--animal-motion-ease, @motion-ease);

    // 上方时钟：HH:MM，等宽数字；数字与冒号处于同一文本行
    &__clock {
        color: var(--animal-time-color, #8b7355);
        font-weight: 900;
        font-size: 44px;
        font-variant-numeric: tabular-nums;
        letter-spacing: 1px;
        line-height: 1;
        white-space: nowrap;
    }

    // 冒号：按秒闪烁；该字体下冒号视觉中心略低于数字，上移对齐
    &__colon {
        display: inline-block;
        color: inherit;
        margin: 0 2px;
        transform: translateY(-0.11em);
        animation: animal-time-blink 1s step-end infinite;
    }

    // 下方日期胶囊：主色底圆角胶囊，星期 · 月日
    &__date {
        display: inline-flex;
        align-items: center;
        gap: var(--animal-spacing-xs, @spacing-xs);
        padding: 4px 14px;
        border-radius: 999px;
        background: var(--animal-primary-color-bg, @primary-color-bg);
        font-size: var(--animal-font-size-sm, @font-size-sm);
        font-weight: 700;
        color: var(--animal-text-color-secondary, @text-color-secondary);
        white-space: nowrap;
    }

    &__weekday {
        color: var(--animal-primary-color, @primary-color);
        font-weight: 800;
        text-transform: uppercase;
        letter-spacing: 1px;
    }

    &__dot {
        color: var(--animal-text-color-disabled, @text-color-disabled);
    }

    &__month-day {
        font-variant-numeric: tabular-nums;
    }

    // ---------- game 变体（竖排 HUD） ----------
    &--game {
        align-items: center;
        gap: 0;
        padding: 20px 32px 15px 32px;
        background: transparent;
        box-shadow: none;
        border-radius: 0;

        // 尺寸与 default 一致：时钟字号/字距、冒号对齐与闪烁均继承 default，此处只留与分割线的间距
        .animal-time__clock {
            margin-bottom: 8px;
        }

        // 分割线：横贯内容宽度再多 5px
        .animal-time__divider {
            width: calc(100% + 5px);
            height: 2px;
            border-radius: 2px;
            background: rgba(159, 146, 125, 0.35);
        }

        // 日期行：月日在左，周几胶囊在右
        .animal-time__game-date {
            display: flex;
            align-items: center;
            gap: 20px;
            margin-top: 5px;
        }

        .animal-time__game-month-day {
            color: var(--animal-time-color, #8b7355);
            font-weight: 800;
            font-size: 22px;
            letter-spacing: 2px;
        }

        // 周几胶囊：奶油底。高度由内边距撑出（7 + 15 + 5 = 27px）。
        // 上方多留 1px：中文的墨迹在字身框里偏上，纯对称居中看起来会发飘。
        .animal-time__game-weekday {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            padding: 7px 16px 5px;
            border-radius: 999px;
            background: @bg-color-input;
            color: var(--animal-time-color, #8b7355);
            font-weight: 900;
            font-size: 15px;
            line-height: 1;
        }
    }
}

@keyframes animal-time-fade-in {
    from {
        opacity: 0;
    }
    to {
        opacity: 1;
    }
}

@keyframes animal-time-blink {
    50% {
        opacity: 0;
    }
}
</style>
