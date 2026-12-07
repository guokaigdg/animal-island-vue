import type { HTMLAttributes } from 'vue';
import type { TimeLocale } from './time';

export type { TimeLocale } from './time';

/** 展示变体：default 时钟卡片（时间 + 日期胶囊） / game 时间-分割线-日期+周几竖排 HUD */
export type TimeVariant = 'default' | 'game';

/**
 * 实时时钟卡片 props，对齐 React 端 TimeProps。
 * React 的 TimeProps extends HTMLAttributes<HTMLDivElement>，Vue 侧保持等价：
 * 原生 div 属性（class / style / id / aria-* 等）经 useAttrs 透传到根元素。
 */
export interface TimeProps extends HTMLAttributes {
    /** 展示变体，默认 default；game 为竖排 HUD 结构 */
    variant?: TimeVariant;
    /** 星期格式，支持 dayjs 核心 token（dddd / ddd / dd 等），默认 dddd */
    weekdayFormat?: string;
    /** 月日格式，支持 dayjs 核心 token（YYYY / MMM / M / D / dddd 等），默认 MMM D，zh-cn 下默认 M月D日 */
    dateFormat?: string;
    /** 日期行语言，决定 dddd / MMM 输出的语言名，默认 en */
    locale?: TimeLocale;
}
