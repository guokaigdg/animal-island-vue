<script setup lang="ts">
import { computed, useAttrs } from 'vue';
import type { CSSProperties } from 'vue';
import sweetCorner from '../../assets/img/scene/sweet-corner.svg';
import coffeeBreak from '../../assets/img/scene/coffee-break.svg';
import type { BackgroundProps, BackgroundType } from './types';

const props = withDefaults(defineProps<BackgroundProps>(), {
    type: 'default',
});

const attrs = useAttrs();

defineSlots<{ default?: () => unknown }>();

const typeClass = computed(() => `animal-background--${props.type}`);

// 场景背景图（Progress 场景图同款）：由 JS 注入 backgroundImage，与 React 版一致
const BG_IMAGE: Partial<Record<BackgroundType, string>> = {
    'sweet-corner': sweetCorner,
    'coffee-break': coffeeBreak,
};

// 用户透传 style 覆盖组件注入的 backgroundImage（v-bind="attrs" 在 :style 之后，同名属性以后者为准）
const bgImageStyle = computed<CSSProperties>(() => {
    const bgImage = BG_IMAGE[props.type];
    return bgImage ? { backgroundImage: `url(${bgImage})` } : {};
});
</script>

<template>
    <div class="animal-background" :class="typeClass" :style="bgImageStyle" v-bind="attrs">
        <slot />
    </div>
</template>

<style lang="less" scoped>
// Background — 装饰背景壁纸（无外部图片资源）
// 基础容器仅定位；具体壁纸由 .animal-background--<type> 提供（与 React bg-<type> 对应）
.animal-background {
    position: relative;
    width: 100%;
    min-height: 100%;
}

// ---------- default — 奶油色波点（默认，与 Card pattern-default 底色一致） ----------
.animal-background--default {
    background:
        radial-gradient(circle, rgba(196, 184, 158, 0.15) 1.5px, transparent 1.5px) 0 0 / 28px 28px,
        radial-gradient(circle, rgba(196, 184, 158, 0.1) 1px, transparent 1px) 7px 7px / 14px 14px,
        var(--animal-background-surface);
}

// ---------- grid — 网格 ----------
.animal-background--grid {
    background-color: var(--animal-background-surface);
    background-image:
        linear-gradient(var(--animal-background-grid) 1px, transparent 1px),
        linear-gradient(90deg, var(--animal-background-grid) 1px, transparent 1px);
    background-size: 24px 24px;
}

// ---------- dots-dark-green — 深绿波点 ----------
.animal-background--dots-dark-green {
    background:
        radial-gradient(circle, rgba(90, 160, 90, 0.22) 1.5px, transparent 1.5px) 0 0 / 28px 28px,
        radial-gradient(circle, rgba(140, 200, 140, 0.15) 1px, transparent 1px) 7px 7px / 14px 14px,
        color-mix(in srgb, #bfe3bf, var(--animal-bg-color) var(--animal-pattern-tint));
}

// ---------- 12 色 dots-* 底色对应 Card pattern-* 系列（粉彩底 + 同色系两层波点） ----------
.animal-background--dots-pink {
    background:
        radial-gradient(circle, rgba(248, 166, 178, 0.18) 1.5px, transparent 1.5px) 0 0 / 28px 28px,
        radial-gradient(circle, rgba(255, 200, 210, 0.12) 1px, transparent 1px) 7px 7px / 14px 14px,
        color-mix(in srgb, #fde4e8, var(--animal-bg-color) var(--animal-pattern-tint));
}

.animal-background--dots-purple {
    background:
        radial-gradient(circle, rgba(183, 125, 238, 0.18) 1.5px, transparent 1.5px) 0 0 / 28px 28px,
        radial-gradient(circle, rgba(220, 180, 255, 0.12) 1px, transparent 1px) 7px 7px / 14px 14px,
        color-mix(in srgb, #f0e8ff, var(--animal-bg-color) var(--animal-pattern-tint));
}

.animal-background--dots-blue {
    background:
        radial-gradient(circle, rgba(136, 157, 240, 0.18) 1.5px, transparent 1.5px) 0 0 / 28px 28px,
        radial-gradient(circle, rgba(180, 195, 255, 0.12) 1px, transparent 1px) 7px 7px / 14px 14px,
        color-mix(in srgb, #e8edff, var(--animal-bg-color) var(--animal-pattern-tint));
}

.animal-background--dots-yellow {
    background:
        radial-gradient(circle, rgba(247, 205, 103, 0.18) 1.5px, transparent 1.5px) 0 0 / 28px 28px,
        radial-gradient(circle, rgba(255, 230, 160, 0.12) 1px, transparent 1px) 7px 7px / 14px 14px,
        color-mix(in srgb, #fff8e0, var(--animal-bg-color) var(--animal-pattern-tint));
}

.animal-background--dots-orange {
    background:
        radial-gradient(circle, rgba(229, 146, 102, 0.18) 1.5px, transparent 1.5px) 0 0 / 28px 28px,
        radial-gradient(circle, rgba(255, 190, 150, 0.12) 1px, transparent 1px) 7px 7px / 14px 14px,
        color-mix(in srgb, #fff0e8, var(--animal-bg-color) var(--animal-pattern-tint));
}

.animal-background--dots-teal {
    background:
        radial-gradient(circle, rgba(130, 213, 187, 0.18) 1.5px, transparent 1.5px) 0 0 / 28px 28px,
        radial-gradient(circle, rgba(170, 235, 210, 0.12) 1px, transparent 1px) 7px 7px / 14px 14px,
        color-mix(in srgb, #e8faf5, var(--animal-bg-color) var(--animal-pattern-tint));
}

.animal-background--dots-green {
    background:
        radial-gradient(circle, rgba(138, 198, 138, 0.18) 1.5px, transparent 1.5px) 0 0 / 28px 28px,
        radial-gradient(circle, rgba(180, 220, 180, 0.12) 1px, transparent 1px) 7px 7px / 14px 14px,
        color-mix(in srgb, #e8f5e8, var(--animal-bg-color) var(--animal-pattern-tint));
}

.animal-background--dots-red {
    background:
        radial-gradient(circle, rgba(252, 115, 109, 0.18) 1.5px, transparent 1.5px) 0 0 / 28px 28px,
        radial-gradient(circle, rgba(255, 160, 155, 0.12) 1px, transparent 1px) 7px 7px / 14px 14px,
        color-mix(in srgb, #ffe8e8, var(--animal-bg-color) var(--animal-pattern-tint));
}

.animal-background--dots-lime-green {
    background:
        radial-gradient(circle, rgba(209, 218, 73, 0.18) 1.5px, transparent 1.5px) 0 0 / 28px 28px,
        radial-gradient(circle, rgba(230, 240, 130, 0.12) 1px, transparent 1px) 7px 7px / 14px 14px,
        color-mix(in srgb, #f5f8e0, var(--animal-bg-color) var(--animal-pattern-tint));
}

.animal-background--dots-yellow-green {
    background:
        radial-gradient(circle, rgba(236, 223, 82, 0.18) 1.5px, transparent 1.5px) 0 0 / 28px 28px,
        radial-gradient(circle, rgba(255, 245, 140, 0.12) 1px, transparent 1px) 7px 7px / 14px 14px,
        color-mix(in srgb, #fffde8, var(--animal-bg-color) var(--animal-pattern-tint));
}

.animal-background--dots-brown {
    background:
        radial-gradient(circle, rgba(154, 131, 90, 0.18) 1.5px, transparent 1.5px) 0 0 / 28px 28px,
        radial-gradient(circle, rgba(190, 165, 120, 0.12) 1px, transparent 1px) 7px 7px / 14px 14px,
        color-mix(in srgb, #f5f0e0, var(--animal-bg-color) var(--animal-pattern-tint));
}

.animal-background--dots-warm-peach-pink {
    background:
        radial-gradient(circle, rgba(225, 140, 111, 0.18) 1.5px, transparent 1.5px) 0 0 / 28px 28px,
        radial-gradient(circle, rgba(255, 185, 160, 0.12) 1px, transparent 1px) 7px 7px / 14px 14px,
        color-mix(in srgb, #fff0e8, var(--animal-bg-color) var(--animal-pattern-tint));
}

// ---------- sprinkles — 圆柱形彩色针糖 ----------
.animal-background--sprinkles {
    /* 圆柱形糖针：每根糖针是两个共用 transform 的圆角矩形 —— 底色 + 竖向高光
       渐变叠加（id=s），模拟圆柱受光；三层互质 tile（190×170 / 230×195 / 255×215，
       各 6 根糖针、固定伪随机位置与角度），最小公倍重复周期约 220000×280000px，
       远超任何屏幕，视觉上等同随机散落；SVG 编码进 CSS，无外部图片文件 */
    background:
        url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='190' height='170'%3E%3Cdefs%3E%3ClinearGradient id='s' x1='0' y1='0' x2='0' y2='1'%3E%3Cstop offset='0' stop-color='%23fff' stop-opacity='.55'/%3E%3Cstop offset='.45' stop-color='%23fff' stop-opacity='0'/%3E%3Cstop offset='1' stop-color='%23000' stop-opacity='.25'/%3E%3C/linearGradient%3E%3C/defs%3E%3Cg transform='translate(18 26) rotate(24)'%3E%3Crect width='17' height='4.6' rx='2.3' fill='%23f8a6b2'/%3E%3Crect width='17' height='4.6' rx='2.3' fill='url(%23s)'/%3E%3C/g%3E%3Cg transform='translate(120 32) rotate(-38)'%3E%3Crect width='15' height='4.4' rx='2.2' fill='%23f5d04a'/%3E%3Crect width='15' height='4.4' rx='2.2' fill='url(%23s)'/%3E%3C/g%3E%3Cg transform='translate(72 76) rotate(76)'%3E%3Crect width='14' height='4.2' rx='2.1' fill='%238ecae6'/%3E%3Crect width='14' height='4.2' rx='2.1' fill='url(%23s)'/%3E%3C/g%3E%3Cg transform='translate(148 108) rotate(12)'%3E%3Crect width='18' height='4.8' rx='2.4' fill='%2395d5b2'/%3E%3Crect width='18' height='4.8' rx='2.4' fill='url(%23s)'/%3E%3C/g%3E%3Cg transform='translate(30 128) rotate(-55)'%3E%3Crect width='15' height='4.4' rx='2.2' fill='%23f4a261'/%3E%3Crect width='15' height='4.4' rx='2.2' fill='url(%23s)'/%3E%3C/g%3E%3Cg transform='translate(104 148) rotate(100)'%3E%3Crect width='13' height='4.2' rx='2.1' fill='%23c9a7f5'/%3E%3Crect width='13' height='4.2' rx='2.1' fill='url(%23s)'/%3E%3C/g%3E%3C/svg%3E")
            0 0 / 190px 170px,
        url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='230' height='195'%3E%3Cdefs%3E%3ClinearGradient id='s' x1='0' y1='0' x2='0' y2='1'%3E%3Cstop offset='0' stop-color='%23fff' stop-opacity='.55'/%3E%3Cstop offset='.45' stop-color='%23fff' stop-opacity='0'/%3E%3Cstop offset='1' stop-color='%23000' stop-opacity='.25'/%3E%3C/linearGradient%3E%3C/defs%3E%3Cg transform='translate(26 30) rotate(-15)'%3E%3Crect width='16' height='4.6' rx='2.3' fill='%2395d5b2'/%3E%3Crect width='16' height='4.6' rx='2.3' fill='url(%23s)'/%3E%3C/g%3E%3Cg transform='translate(142 22) rotate(52)'%3E%3Crect width='14' height='4.2' rx='2.1' fill='%23f8a6b2'/%3E%3Crect width='14' height='4.2' rx='2.1' fill='url(%23s)'/%3E%3C/g%3E%3Cg transform='translate(198 68) rotate(-70)'%3E%3Crect width='15' height='4.4' rx='2.2' fill='%23f5d04a'/%3E%3Crect width='15' height='4.4' rx='2.2' fill='url(%23s)'/%3E%3C/g%3E%3Cg transform='translate(60 98) rotate(33)'%3E%3Crect width='17' height='4.6' rx='2.3' fill='%23c9a7f5'/%3E%3Crect width='17' height='4.6' rx='2.3' fill='url(%23s)'/%3E%3C/g%3E%3Cg transform='translate(168 128) rotate(-8)'%3E%3Crect width='16' height='4.6' rx='2.3' fill='%238ecae6'/%3E%3Crect width='16' height='4.6' rx='2.3' fill='url(%23s)'/%3E%3C/g%3E%3Cg transform='translate(96 162) rotate(118)'%3E%3Crect width='14' height='4.2' rx='2.1' fill='%23f4a261'/%3E%3Crect width='14' height='4.2' rx='2.1' fill='url(%23s)'/%3E%3C/g%3E%3C/svg%3E")
            45px 30px / 230px 195px,
        url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='255' height='215'%3E%3Cdefs%3E%3ClinearGradient id='s' x1='0' y1='0' x2='0' y2='1'%3E%3Cstop offset='0' stop-color='%23fff' stop-opacity='.55'/%3E%3Cstop offset='.45' stop-color='%23fff' stop-opacity='0'/%3E%3Cstop offset='1' stop-color='%23000' stop-opacity='.25'/%3E%3C/linearGradient%3E%3C/defs%3E%3Cg transform='translate(30 26) rotate(65)'%3E%3Crect width='16' height='4.6' rx='2.3' fill='%23f4a261'/%3E%3Crect width='16' height='4.6' rx='2.3' fill='url(%23s)'/%3E%3C/g%3E%3Cg transform='translate(152 38) rotate(-30)'%3E%3Crect width='15' height='4.4' rx='2.2' fill='%23c9a7f5'/%3E%3Crect width='15' height='4.4' rx='2.2' fill='url(%23s)'/%3E%3C/g%3E%3Cg transform='translate(222 88) rotate(15)'%3E%3Crect width='17' height='4.8' rx='2.4' fill='%23f8a6b2'/%3E%3Crect width='17' height='4.8' rx='2.4' fill='url(%23s)'/%3E%3C/g%3E%3Cg transform='translate(82 118) rotate(-95)'%3E%3Crect width='14' height='4.2' rx='2.1' fill='%23f5d04a'/%3E%3Crect width='14' height='4.2' rx='2.1' fill='url(%23s)'/%3E%3C/g%3E%3Cg transform='translate(186 158) rotate(48)'%3E%3Crect width='15' height='4.4' rx='2.2' fill='%2395d5b2'/%3E%3Crect width='15' height='4.4' rx='2.2' fill='url(%23s)'/%3E%3C/g%3E%3Cg transform='translate(42 184) rotate(10)'%3E%3Crect width='16' height='4.6' rx='2.3' fill='%238ecae6'/%3E%3Crect width='16' height='4.6' rx='2.3' fill='url(%23s)'/%3E%3C/g%3E%3C/svg%3E")
            90px 60px / 255px 215px,
        color-mix(in srgb, #fdf3e3, var(--animal-bg-color) var(--animal-pattern-tint));
}

// ---------- sweet-corner / coffee-break — 场景背景图（Progress 场景图同款，cover 铺满） ----------
// 背景图由组件内联 style 注入（与 React 版一致），此类仅提供底色 + cover 布局
.animal-background--sweet-corner,
.animal-background--coffee-break {
    background-color: var(--animal-scene-shade);
    background-blend-mode: var(--animal-scene-blend);
    background-position: center;
    background-size: cover;
    background-repeat: no-repeat;
}
</style>
