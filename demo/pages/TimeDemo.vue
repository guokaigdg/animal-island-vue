<script setup lang="ts">
import { Time } from '@';
import { sectionStyle, sectionTitleStyle, tagStyle, labelStyle, ApiTable, CodeBlock } from '../tools';
import type { ApiRow } from '../tools';

const TIME_API: ApiRow[] = [
    {
        prop: 'variant',
        desc: '展示变体：default 时钟卡片 / game 竖排 HUD（时间 / 分割线 / 月日 + 周几）',
        type: "'default' | 'game'",
        defaultVal: "'default'",
    },
    { prop: 'weekdayFormat', desc: '星期格式（dayjs 核心 token）', type: 'string', defaultVal: "'dddd'" },
    {
        prop: 'dateFormat',
        desc: '月日格式（dayjs 核心 token）',
        type: 'string',
        defaultVal: "'MMM D'（zh-cn 下 'M月D日'）",
    },
    { prop: 'locale', desc: '日期行语言', type: `'en' | 'zh-cn'`, defaultVal: "'en'" },
    { prop: 'style', desc: '自定义内联样式', type: 'CSSProperties', defaultVal: '-' },
    {
        prop: '(attrs)',
        desc: '其余原生 div 属性（class / id / aria-* 等）经 fallthrough 透传到根节点',
        type: 'HTMLAttributes',
        defaultVal: '-',
    },
];

const code = `<script setup lang="ts">
import { Time } from 'animal-island-vue';
<\/script>

<template>
    <Time />
    <Time variant="game" />
    <Time variant="game" locale="zh-cn" />
    <Time locale="zh-cn" />
    <Time weekday-format="ddd" date-format="YYYY/MM/DD" />
    <Time locale="zh-cn" weekday-format="ddd" date-format="YYYY年M月D日" />
    <Time class="my-time" aria-label="岛屿时间" />
<\/template>`;

// 示例区：每个区块内一行显示 2 个 Time，卡片之间垂直居中
const pairStyle = { display: 'flex', gap: '32px', alignItems: 'center' } as const;

const cssCode = `.my-time {
    /* 覆盖 Time 使用的设计变量：时钟颜色、日期颜色、日期字号、字体 */
    --animal-time-color: #fffdf4;
    --animal-text-color: #fffdf4;
    --animal-text-color-disabled: #e0bd75;
    --animal-primary-color: #ffd166;
    --animal-primary-color-bg: #3d2a17;
    --animal-font-family: 'Noto Sans SC', 'Nunito', sans-serif;
    --animal-font-size-sm: 15px;

    background: linear-gradient(160deg, #0f4c46 0%, #137f74 55%, #19c8b9 100%);
    border-radius: 28px;
    padding: 24px 36px 18px;
    box-shadow: 0 14px 30px rgba(15, 76, 70, 0.28);
}`;
</script>

<template>
    <div :style="sectionStyle">
        <div :style="sectionTitleStyle">Time <span :style="tagStyle">实时时钟</span></div>

        <div :style="labelStyle">HUD 风格的实时时钟卡片，实时显示星期、月日与 HH:MM，每秒自动刷新。</div>
        <div :style="pairStyle">
            <Time style="margin-right: 24px" />
            <Time variant="game" />
        </div>

        <div :style="labelStyle">variant="game" — 竖排 HUD：时间 / 分割线 / 月日 + 周几</div>
        <div :style="pairStyle">
            <Time variant="game" />
            <Time variant="game" locale="zh-cn" />
        </div>

        <div :style="labelStyle">中文日期：locale="zh-cn"（内置，无需额外注册）</div>
        <div :style="pairStyle">
            <Time locale="zh-cn" />
            <Time locale="zh-cn" variant="game" />
        </div>

        <div :style="labelStyle">用 dayjs token 定制星期与月日</div>
        <div :style="pairStyle">
            <Time weekday-format="ddd" date-format="YYYY/MM/DD" />
            <Time locale="zh-cn" weekday-format="ddd" date-format="YYYY年M月D日" />
        </div>

        <div :style="labelStyle">搭配 class 自定义：class 合并到根节点，用 CSS 变量换色并覆盖背景、描边与字体</div>
        <div :style="pairStyle">
            <Time class="my-time" aria-label="岛屿时间" />
            <Time variant="game" aria-label="岛屿时间" />
        </div>

        <CodeBlock :code="code" />
        <div :style="labelStyle">自定义样式由使用方在 CSS 中提供</div>
        <CodeBlock :code="cssCode" />
        <ApiTable :rows="TIME_API" />
    </div>
</template>

<style scoped>
.my-time {
    --animal-time-color: #fffdf4;
    --animal-text-color: #fffdf4;
    --animal-text-color-disabled: #e0bd75;
    --animal-primary-color: #ffd166;
    --animal-time-weekday-color: var(--animal-primary-color);
    --animal-primary-color-bg: #3d2a17;
    --animal-font-family: 'Noto Sans SC', 'Nunito', sans-serif;
    --animal-font-size-sm: 15px;

    background: linear-gradient(160deg, #0f4c46 0%, #137f74 55%, #19c8b9 100%);
    border-radius: 28px;
    padding: 24px 36px 18px;
    box-shadow: 0 14px 30px rgba(15, 76, 70, 0.28);
}
</style>
