import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import { nextTick } from 'vue';
import Time from './Time.vue';
import { formatDate, getDefaultDateFormat } from './time';

describe('Time', () => {
    beforeEach(() => {
        vi.useFakeTimers();
        // 本地时间字符串（不带 Z）：周一 Jun 8 09:30，各时区断言一致
        vi.setSystemTime(new Date('2026-06-08T09:30:00'));
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('渲染当前星期、月日与 HH:MM', async () => {
        const wrapper = mount(Time);
        await nextTick();
        expect(wrapper.text()).toContain('Monday');
        expect(wrapper.text()).toContain('Jun 8');
        expect(wrapper.find('.animal-time__clock').text()).toContain('09:30');
        expect(wrapper.find('.animal-time__colon').text()).toBe(':');
    });

    it('locale="zh-cn" 渲染中文星期与月日', async () => {
        const wrapper = mount(Time, { props: { locale: 'zh-cn' } });
        await nextTick();
        expect(wrapper.text()).toContain('星期一');
        expect(wrapper.text()).toContain('6月8日');
    });

    it('weekdayFormat / dateFormat 按 dayjs token 输出', async () => {
        const wrapper = mount(Time, { props: { weekdayFormat: 'ddd', dateFormat: 'YYYY/MM/DD' } });
        await nextTick();
        expect(wrapper.text()).toContain('Mon');
        expect(wrapper.text()).toContain('2026/06/08');
    });

    it('自定义 dateFormat 与 zh-cn 语言组合', async () => {
        const wrapper = mount(Time, { props: { locale: 'zh-cn', dateFormat: 'YYYY年M月D日' } });
        await nextTick();
        expect(wrapper.text()).toContain('2026年6月8日');
    });

    it('每秒刷新，跨分钟后更新显示', async () => {
        const wrapper = mount(Time);
        await nextTick();
        vi.advanceTimersByTime(60_000);
        await nextTick();
        const clock = wrapper.find('.animal-time__clock');
        expect(clock.text()).toContain('09:31');
        expect(clock.text()).not.toContain('09:30');
    });

    it('卸载时清除定时器', () => {
        expect(vi.getTimerCount()).toBe(0);
        const wrapper = mount(Time);
        expect(vi.getTimerCount()).toBe(1);
        wrapper.unmount();
        expect(vi.getTimerCount()).toBe(0);
    });

    it('挂载前渲染 --:--，挂载后写入真实时间（SSR 安全）', async () => {
        const wrapper = mount(Time);
        // 初始渲染发生在挂载前：now 为 null 时 show '--:--'
        expect(wrapper.find('.animal-time__clock').text()).toContain('--:--');
        await nextTick();
        // 挂载 tick 后立即写入真实时间
        expect(wrapper.find('.animal-time__clock').text()).toContain('09:30');
    });

    it('应用 className 与原生属性透传', async () => {
        const wrapper = mount(Time, {
            attrs: { class: 'my-time', 'aria-label': '岛屿时间', id: 'island-clock' },
        });
        await nextTick();
        const el = wrapper.find('[role="timer"]');
        expect(el.classes()).toContain('animal-time');
        expect(el.classes()).toContain('my-time');
        expect(el.attributes('aria-label')).toBe('岛屿时间');
        expect(el.attributes('id')).toBe('island-clock');
    });

    describe('game 变体', () => {
        it('渲染竖排 HUD：时间 / 分割线 / 月日 + 周几胶囊', async () => {
            const wrapper = mount(Time, { props: { variant: 'game' } });
            await nextTick();
            expect(wrapper.find('.animal-time__clock').text()).toContain('09:30');
            expect(wrapper.find('.animal-time__divider').exists()).toBe(true);
            expect(wrapper.find('.animal-time__game-month-day').text()).toBe('Jun 8');
            expect(wrapper.find('.animal-time__game-weekday').text()).toBe('Monday');
        });

        it('分割线是装饰性的，对读屏隐藏', async () => {
            const wrapper = mount(Time, { props: { variant: 'game' } });
            await nextTick();
            expect(wrapper.find('.animal-time__divider').attributes('aria-hidden')).toBe('true');
        });

        it('月日与周几分列，不走默认变体的单个日期胶囊', async () => {
            const wrapper = mount(Time, { props: { variant: 'game' } });
            await nextTick();
            expect(wrapper.find('.animal-time__game-date').exists()).toBe(true);
            expect(wrapper.find('.animal-time__game-month-day').text()).toBe('Jun 8');
            expect(wrapper.find('.animal-time__game-weekday').text()).toBe('Monday');
            expect(wrapper.find('.animal-time__date').exists()).toBe(false);
        });

        it('格式 token 与 locale 对 game 变体同样生效', async () => {
            const wrapper = mount(Time, {
                props: { variant: 'game', locale: 'zh-cn', weekdayFormat: 'ddd', dateFormat: 'YYYY/MM/DD' },
            });
            await nextTick();
            expect(wrapper.text()).toContain('2026/06/08');
            expect(wrapper.text()).toContain('周一');
        });

        it('默认是 default 变体，没有分割线', async () => {
            const wrapper = mount(Time);
            await nextTick();
            expect(wrapper.find('.animal-time--game').exists()).toBe(false);
            expect(wrapper.find('.animal-time__divider').exists()).toBe(false);
        });

        it('保留 role=timer 与 aria-live=off，且 className 照常合并', async () => {
            const wrapper = mount(Time, { props: { variant: 'game' }, attrs: { class: 'my-game-time' } });
            await nextTick();
            const el = wrapper.find('[role="timer"]');
            expect(el.classes()).toContain('animal-time');
            expect(el.classes()).toContain('animal-time--game');
            expect(el.classes()).toContain('my-game-time');
            expect(el.attributes('aria-live')).toBe('off');
        });
    });

    describe('formatDate（dayjs token 子集）', () => {
        const date = new Date('2026-06-08T09:30:00');

        it('默认格式按 locale 区分', () => {
            expect(getDefaultDateFormat('en')).toBe('MMM D');
            expect(getDefaultDateFormat('zh-cn')).toBe('M月D日');
            expect(formatDate(date, getDefaultDateFormat('en'), 'en')).toBe('Jun 8');
            expect(formatDate(date, getDefaultDateFormat('zh-cn'), 'zh-cn')).toBe('6月8日');
        });

        it('常见 token：YYYY MM DD dddd ddd dd MMM', () => {
            expect(formatDate(date, 'YYYY-MM-DD', 'en')).toBe('2026-06-08');
            expect(formatDate(date, 'dddd', 'en')).toBe('Monday');
            expect(formatDate(date, 'ddd', 'en')).toBe('Mon');
            expect(formatDate(date, 'dd', 'en')).toBe('Mo');
            expect(formatDate(date, 'MMMM D', 'en')).toBe('June 8');
        });

        it('中文 token 与字面字符原样保留', () => {
            expect(formatDate(date, 'YYYY年M月D日', 'zh-cn')).toBe('2026年6月8日');
            expect(formatDate(date, 'dddd M月D日', 'zh-cn')).toBe('星期一 6月8日');
        });

        it('长 token 优先匹配，不被短 token 截断', () => {
            expect(formatDate(date, 'ddd', 'en')).toBe('Mon'); // 不是 M + o + n
            expect(formatDate(date, 'dddd', 'en')).toBe('Monday');
            expect(formatDate(date, 'MMMM', 'en')).toBe('June'); // 不是 MMM + M
        });
    });
});
