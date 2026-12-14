import { describe, expect, it, vi } from 'vitest';
import { mount, type DOMWrapper, type VueWrapper } from '@vue/test-utils';
import Chart from './Chart.vue';
import type { ChartCandle, ChartCandleFeature, ChartProps, ChartSeries } from './types';

function candle(close: number, volume?: number): ChartCandle {
    return { open: close, close, low: close, high: close, volume };
}

const series: ChartSeries[] = [
    { name: '果价', data: [10, 15, 13, 8, 17, 19].map((price, i) => candle(price, 100 * (i + 1))) },
];
const featureNames = ['成交量', 'MA5 均线', '划线'];

type MountProps = Partial<ChartProps> & {
    series: ChartProps['series'];
    onDataClick?: (event: unknown) => void;
    onCandleFeaturesChange?: (features: ChartCandleFeature[]) => void;
};

/** 需要真实焦点的用例必须挂进文档，否则 jsdom 的 focus() 不会改变 activeElement。 */
const mountChart = (props: MountProps): VueWrapper => mount(Chart, { props, attachTo: document.body }) as VueWrapper;

const buttonByText = (wrapper: VueWrapper, text: string) =>
    wrapper.findAll('button').find((button) => button.text() === text);

/** 按 aria-label 匹配节点，等价于 testing-library 的 getByRole(name)。 */
const byLabel = (wrapper: VueWrapper, selector: string, pattern: RegExp) =>
    wrapper.findAll(selector).find((node) => pattern.test(node.attributes('aria-label') ?? ''));

const trendLines = (wrapper: VueWrapper) =>
    wrapper.findAll('[role="img"]').filter((node) => /^趋势线/.test(node.attributes('aria-label') ?? ''));

/** 趋势线端点依赖指针坐标；jsdom 事件对象需要真实 MouseEvent 才能带上 clientX/clientY。 */
const clickAt = (node: DOMWrapper<Element> | Element, init: MouseEventInit) => {
    const element = 'element' in node ? node.element : node;
    element.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, button: 0, ...init }));
};

describe('Chart K 线工具', () => {
    it('基础模式可以单独开启成交量，再一键开启或关闭整组工具', async () => {
        const changed = vi.fn();
        const wrapper = mountChart({ type: 'candle', series, onCandleFeaturesChange: changed });
        const advanced = wrapper.find('[role="switch"]');
        expect(advanced.attributes('aria-checked')).toBe('false');
        featureNames.forEach((name) => expect(buttonByText(wrapper, name)!.attributes('aria-pressed')).toBe('false'));
        expect(wrapper.find('[data-candle-volume]').exists()).toBe(false);

        await buttonByText(wrapper, '成交量')!.trigger('click');
        expect(wrapper.find('[role="switch"]').attributes('aria-checked')).toBe('false');
        expect(changed).toHaveBeenLastCalledWith(['volume']);
        expect(wrapper.find('[data-candle-volume]').exists()).toBe(true);
        expect(wrapper.find('[data-candle-ma]').exists()).toBe(false);

        await wrapper.find('[role="switch"]').trigger('click');
        expect(wrapper.find('[role="switch"]').attributes('aria-checked')).toBe('true');
        featureNames.forEach((name) => expect(buttonByText(wrapper, name)!.attributes('aria-pressed')).toBe('true'));
        expect(wrapper.find('[data-candle-ma]').exists()).toBe(true);
        expect(buttonByText(wrapper, '绘制趋势线')).toBeTruthy();

        await wrapper.find('[role="switch"]').trigger('click');
        expect(changed).toHaveBeenLastCalledWith([]);
        expect(wrapper.find('[role="switch"]').attributes('aria-checked')).toBe('false');
        expect(wrapper.find('[data-candle-volume]').exists()).toBe(false);
        expect(wrapper.find('[data-candle-ma]').exists()).toBe(false);
        expect(buttonByText(wrapper, '绘制趋势线')).toBeUndefined();
    });

    it('回调修改成交量配置时不会影响非受控状态', async () => {
        const consumeFeatures = vi.fn((features: ChartCandleFeature[]) => features.splice(0));
        const wrapper = mountChart({ type: 'candle', series, onCandleFeaturesChange: consumeFeatures });
        await buttonByText(wrapper, '成交量')!.trigger('click');
        expect(consumeFeatures).toHaveReturnedWith(['volume']);
        expect(buttonByText(wrapper, '成交量')!.attributes('aria-pressed')).toBe('true');
        expect(wrapper.find('[data-candle-volume]').exists()).toBe(true);
    });

    it('受控配置以外部值为准，其他类型忽略 K 线配置', async () => {
        const changed = vi.fn();
        const wrapper = mountChart({ type: 'candle', series, candleFeatures: [], onCandleFeaturesChange: changed });
        await buttonByText(wrapper, '成交量')!.trigger('click');
        expect(changed).toHaveBeenLastCalledWith(['volume']);
        expect(buttonByText(wrapper, '成交量')!.attributes('aria-pressed')).toBe('false');

        await wrapper.setProps({ candleFeatures: ['volume'] });
        expect(buttonByText(wrapper, '成交量')!.attributes('aria-pressed')).toBe('true');

        await wrapper.setProps({
            type: 'line',
            series: [{ name: '果价', data: [10, 15] }],
            candleFeatures: 'advanced',
        });
        expect(wrapper.find('[role="switch"]').exists()).toBe(false);
        expect(wrapper.find('[data-candle-volume]').exists()).toBe(false);
        expect(wrapper.find('[data-candle-ma]').exists()).toBe(false);
    });

    it('成交量柱与蜡烛对齐，放大成交量不改变价格刻度，零值和缺测分别处理', async () => {
        const volumes = [4, 8, 0, undefined, -1, Infinity, NaN];
        const makeSeries = (factor: number): ChartSeries[] => [
            {
                name: '果价',
                data: volumes.map((v, i) => ({
                    ...candle(20 + i, v === undefined ? undefined : v * factor),
                    open: i === 1 ? 22 : 20,
                    high: 30 + i,
                    low: 10,
                })),
            },
        ];
        const wrapper = mountChart({ type: 'candle', series: makeSeries(1), defaultCandleFeatures: ['volume'] });
        const marks = wrapper.findAll('[data-chart-mark]');
        expect(marks).toHaveLength(volumes.length);
        const bars = wrapper.findAll('rect[data-candle-volume]');
        expect(bars).toHaveLength(2);
        expect(wrapper.findAll('[data-candle-volume]')).toHaveLength(3);
        expect(marks[2].find('[data-candle-volume]').exists()).toBe(true);
        const wicks = marks.map((mark) => mark.find('line:not([data-candle-volume])')!);
        const prices = wicks.map((wick) => wick.attributes('y1'));
        bars.forEach((bar, i) => {
            expect(Number(bar.attributes('x')) + Number(bar.attributes('width')) / 2).toBeCloseTo(
                Number(wicks[i].attributes('x1'))
            );
            expect(bar.attributes('fill')).toBe(wicks[i].attributes('stroke'));
            expect(Number(bar.attributes('y'))).toBeGreaterThan(Number(wicks[i].attributes('y2')));
        });
        expect(Number(bars[1].attributes('height')) / Number(bars[0].attributes('height'))).toBeCloseTo(2);

        await bars[1].trigger('click');
        expect(wrapper.find('[role="tooltip"]').text()).toMatch(/成交量\s*8/);

        await wrapper.setProps({ series: makeSeries(1000000) });
        const updatedWicks = wrapper.findAll('[data-chart-mark] line:not([data-candle-volume])');
        expect(updatedWicks.map((wick) => wick.attributes('y1'))).toEqual(prices);

        const rows = wrapper.findAll('table tr');
        expect(rows[2].findAll('td').at(-1)!.text()).toBe('8000000');
        expect(rows[3].findAll('td').at(-1)!.text()).toBe('0');
        expect(rows[4].findAll('td').at(-1)!.text()).toBe('—');
    });

    it('MA5 取当前系列连续五个收盘价的均值，缺测后重新累计', () => {
        const data = [10, 20, 30, 40, 50, null, 30, 40, 50, 60, 70].map((v) => (v === null ? null : candle(v)));
        const wrapper = mountChart({
            type: 'candle',
            series: [
                { name: '果价', data },
                { name: '茶价', data: [candle(12), candle(18)] },
            ],
            defaultCandleFeatures: ['movingAverage'],
        });
        const wicks = wrapper.findAll('[data-chart-mark] line');
        const averages = wrapper.findAll('circle[data-candle-ma]');
        expect(averages).toHaveLength(2);
        expect(wrapper.find('path[data-candle-ma]').exists()).toBe(false);
        averages.forEach((average, i) => {
            expect(Number(average.attributes('cx'))).toBeCloseTo(Number(wicks[i * 5 + 4].attributes('x1')));
            expect(Number(average.attributes('cy'))).toBeCloseTo(Number(wicks[i * 5 + 2].attributes('y1')));
        });
    });

    it('键盘可取消、完成、撤销划线，收起成交量后端点仍随价格轴定位', async () => {
        const onDataClick = vi.fn();
        const wrapper = mountChart({
            type: 'candle',
            series,
            defaultCandleFeatures: 'advanced',
            onDataClick,
        });
        await buttonByText(wrapper, '绘制趋势线')!.trigger('click');
        const surface = byLabel(wrapper, '[role="button"]', /^选择起点/)!;
        expect(document.activeElement).toBe(surface.element);
        await surface.trigger('keydown', { key: 'Enter' });
        await surface.trigger('keydown', { key: 'Escape' });
        expect(trendLines(wrapper)).toHaveLength(0);

        await buttonByText(wrapper, '绘制趋势线')!.trigger('click');
        const editor = byLabel(wrapper, '[role="button"]', /^选择起点/)!;
        await editor.trigger('keydown', { key: 'Enter' });
        await editor.trigger('keydown', { key: 'ArrowRight' });
        await editor.trigger('keydown', { key: 'ArrowUp' });
        await editor.trigger('keydown', { key: 'Enter' });
        const line = trendLines(wrapper)[0];
        const x = line.attributes('x2');
        const y = line.attributes('y2');
        expect(Number(x)).toBeGreaterThan(Number(line.attributes('x1')));
        expect(Number(y)).toBeLessThan(Number(line.attributes('y1')));

        await buttonByText(wrapper, '成交量')!.trigger('click');
        const moved = trendLines(wrapper)[0];
        expect(moved.attributes('x2')).toBe(x);
        expect(moved.attributes('y2')).not.toBe(y);

        await buttonByText(wrapper, '撤销趋势线')!.trigger('click');
        expect(trendLines(wrapper)).toHaveLength(0);
        expect(onDataClick).not.toHaveBeenCalled();
    });

    it('数据更新隐藏最后一条趋势线时，撤销仍移除该线', async () => {
        const categories = ['A', 'B', 'C'];
        const chart = (count: number) => ({
            series: [{ name: series[0].name, data: series[0].data.slice(0, count) }],
            categories: categories.slice(0, count),
        });
        const wrapper = mountChart({ type: 'candle', defaultCandleFeatures: ['drawing'], ...chart(3) });
        const visibleLine = /^趋势线，A .* 至 B /;
        const hiddenLine = /^趋势线，B .* 至 C /;

        await buttonByText(wrapper, '绘制趋势线')!.trigger('click');
        let editor = byLabel(wrapper, '[role="button"]', /^选择起点/)!;
        await editor.trigger('keydown', { key: 'ArrowLeft' });
        await editor.trigger('keydown', { key: 'Enter' });
        await editor.trigger('keydown', { key: 'ArrowRight' });
        await editor.trigger('keydown', { key: 'Enter' });

        await buttonByText(wrapper, '绘制趋势线')!.trigger('click');
        editor = byLabel(wrapper, '[role="button"]', /^选择起点/)!;
        await editor.trigger('keydown', { key: 'Enter' });
        await editor.trigger('keydown', { key: 'ArrowRight' });
        await editor.trigger('keydown', { key: 'Enter' });
        expect(byLabel(wrapper, '[role="img"]', hiddenLine)).toBeTruthy();

        await wrapper.setProps(chart(2));
        expect(byLabel(wrapper, '[role="img"]', hiddenLine)).toBeUndefined();
        await buttonByText(wrapper, '撤销趋势线')!.trigger('click');

        await wrapper.setProps(chart(3));
        expect(byLabel(wrapper, '[role="img"]', visibleLine)).toBeTruthy();
        expect(byLabel(wrapper, '[role="img"]', hiddenLine)).toBeUndefined();
    });

    it('按两次指针位置确定趋势线，完成后恢复蜡烛点击', async () => {
        const onDataClick = vi.fn();
        const wrapper = mountChart({ type: 'candle', series, defaultCandleFeatures: ['drawing'], onDataClick });
        await buttonByText(wrapper, '绘制趋势线')!.trigger('click');
        const surface = byLabel(wrapper, '[role="button"]', /^选择起点/)!;
        vi.spyOn(surface.element, 'getBoundingClientRect').mockReturnValue(new DOMRect(10, 20, 400, 180));
        clickAt(surface, { clientX: 60, clientY: 140 });
        await wrapper.vm.$nextTick();
        clickAt(surface, { clientX: 330, clientY: 60 });
        await wrapper.vm.$nextTick();

        const line = trendLines(wrapper)[0];
        expect(Number(line.attributes('x2'))).toBeGreaterThan(Number(line.attributes('x1')));
        expect(Number(line.attributes('y2'))).toBeLessThan(Number(line.attributes('y1')));
        expect(onDataClick).not.toHaveBeenCalled();

        await byLabel(wrapper, '[data-chart-mark]', /^果价，1，/)!.trigger('click');
        expect(onDataClick).toHaveBeenCalledWith(expect.objectContaining({ dataIndex: 0, value: 10 }));
    });
});
