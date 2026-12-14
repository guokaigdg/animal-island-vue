import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mount, type VueWrapper } from '@vue/test-utils';
import { nextTick } from 'vue';
import Chart from './Chart.vue';
import type { ChartProps, ChartType } from './types';

const series = [
    {
        name: '到访',
        data: [
            { name: '果园', x: 1, y: 12 },
            { name: '海岸', x: 2, y: 24 },
            { name: '广场', x: 3, y: 36 },
        ],
    },
];
const candleSeries = [{ name: '集市', data: [{ open: 12, close: 14, low: 10, high: 16, volume: 80 }] }];
const regions: ChartProps['regions'] = [
    {
        name: '果园',
        polygons: [
            [
                [0, 0],
                [1, 0],
                [0, 1],
            ],
        ],
    },
];

/** React 侧用 CSS module 哈希类名；Vue 侧是固定的 animal-chart__* 类名。 */
const wipe = 'g[clip-path] [role="button"]';
const shapes: Record<ChartType, string> = {
    column: 'rect.animal-chart__entry-vertical',
    bar: 'rect.animal-chart__entry-horizontal',
    line: wipe,
    area: wipe,
    mount: 'path.animal-chart__entry-vertical',
    mix: wipe,
    scatter: 'circle.animal-chart__entry-point',
    bubble: 'circle.animal-chart__entry-point',
    pie: 'mask circle.animal-chart__entry-sweep',
    ring: 'mask circle.animal-chart__entry-sweep',
    rose: 'mask circle.animal-chart__entry-sweep',
    radar: 'polygon.animal-chart__entry-radar',
    arcbar: 'path.animal-chart__arcbar-progress',
    gauge: 'line.animal-chart__gauge-needle',
    funnel: '.animal-chart__entry-funnel-stage > path',
    word: 'text.animal-chart__entry-word',
    candle: wipe,
    map: '.animal-chart__entry-region > path',
    time: wipe,
};

function mockIntersection() {
    const targets = new Map<Element, (visible: boolean) => void>();
    vi.stubGlobal(
        'IntersectionObserver',
        class {
            target?: Element;
            constructor(
                private callback: (entries: Pick<IntersectionObserverEntry, 'isIntersecting' | 'target'>[]) => void
            ) {}
            observe(target: Element) {
                this.target = target;
                targets.set(target, (isIntersecting) => this.callback([{ target, isIntersecting }]));
            }
            disconnect() {
                if (this.target) targets.delete(this.target);
            }
        }
    );
    return async (visible: boolean) => {
        Array.from(targets.values()).forEach((notify) => notify(visible));
        await nextTick();
    };
}

/** 追踪所有挂载实例，afterEach 统一卸载，避免残留 RAF/IO 干扰后续用例。 */
const mounted: VueWrapper[] = [];
type MountProps = Partial<ChartProps> & { onDataClick?: (event: unknown) => void };
/** Vue 的响应式更新走微任务，需在每次 mount / setProps 后显式刷新。 */
const mountChart = async (props: MountProps) => {
    const wrapper = mount(Chart, { props: props as MountProps & { series: ChartProps['series'] } }) as VueWrapper;
    mounted.push(wrapper);
    await nextTick();
    return wrapper;
};
const canvas = (wrapper: VueWrapper) => wrapper.find('.animal-chart__canvas');
const phase = (wrapper: VueWrapper) => canvas(wrapper).attributes('data-entry');
const duration = (wrapper: VueWrapper) =>
    (canvas(wrapper).element as SVGElement).style.getPropertyValue('--chart-entry-duration');
const figureStyle = (wrapper: VueWrapper) => (wrapper.find('[role="figure"]').element as HTMLElement).style;
const frame = async () => {
    vi.advanceTimersToNextFrame();
    await nextTick();
};
const advance = async (ms: number) => {
    vi.advanceTimersByTime(ms);
    await nextTick();
};
/**
 * 重建 ChartCanvas 时 watch(flush:post) 会让双 RAF 晚一拍注册，精确帧数不稳；
 * 这里持续推进帧直到状态到位，验证"能进入 running"而非"恰好第 N 帧"。
 */
const runUntilRunning = async (wrapper: VueWrapper, maxFrames = 8) => {
    for (let i = 0; i < maxFrames && phase(wrapper) !== 'running'; i++) {
        vi.advanceTimersToNextFrame();
        await nextTick();
        await nextTick();
    }
};

describe('Chart 初始化动画', () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });
    afterEach(() => {
        mounted.splice(0).forEach((w) => w.unmount());
        vi.useRealTimers();
        vi.unstubAllGlobals();
    });

    it.each(Object.keys(shapes) as ChartType[])('%s 为数据图形保留初始帧，再进入动画并结束', async (type) => {
        const wrapper = await mountChart({ type, series: type === 'candle' ? candleSeries : series, regions });
        const svg = canvas(wrapper);
        expect(phase(wrapper)).toBe('pending');
        expect(duration(wrapper)).toBe('800ms');
        expect(svg.find(shapes[type]).exists()).toBe(true);
        expect(svg.findAll('[role="button"]').length).toBeGreaterThan(0);
        await frame();
        expect(phase(wrapper)).toBe('pending');
        await frame();
        expect(phase(wrapper)).toBe('running');
        await advance(799);
        expect(phase(wrapper)).toBe('running');
        await advance(1);
        expect(phase(wrapper)).toBe('done');
    });

    it('视口外等待异步数据首次可见，重复滚动、更新尺寸及数据都保持完成状态', async () => {
        const intersect = mockIntersection();
        const wrapper = await mountChart({ series, loading: true });
        expect(wrapper.find('[data-entry]').exists()).toBe(false);
        await wrapper.setProps({ series: [] });
        await nextTick();
        expect(wrapper.find('[data-entry]').exists()).toBe(false);
        await wrapper.setProps({ loading: false, series });
        await nextTick();
        await intersect(false);
        await advance(1000);
        expect(phase(wrapper)).toBe('pending');
        await intersect(true);
        await runUntilRunning(wrapper);
        expect(phase(wrapper)).toBe('running');
        await advance(1000);
        await intersect(false);
        await intersect(true);
        await wrapper.setProps({ series: [{ name: '到访', data: [42] }] });
        await nextTick();
        Object.defineProperty(canvas(wrapper).element.parentElement, 'clientWidth', {
            configurable: true,
            value: 472,
        });
        window.dispatchEvent(new Event('resize'));
        await nextTick();
        expect(canvas(wrapper).attributes('width')).toBe('472');
        expect(phase(wrapper)).toBe('done');
        expect(
            canvas(wrapper)
                .findAll('[role="button"]')
                .find((m) => m.attributes('aria-label') === '到访，1，42')
        ).toBeTruthy();
    });

    it('换图类型和重新挂载各自触发一次入场', async () => {
        const wrapper = await mountChart({ type: 'column', series });
        await frame();
        await frame();
        await advance(1000);
        await wrapper.setProps({ type: 'bar' });
        await nextTick();
        expect(phase(wrapper)).toBe('pending');
        await runUntilRunning(wrapper);
        expect(phase(wrapper)).toBe('running');
        const remounted = await mountChart({ type: 'bar', series });
        expect(phase(remounted)).toBe('pending');
    });

    it('同页多张图的裁剪和扇区遮罩分别引用本图定义', async () => {
        const host = document.createElement('div');
        document.body.appendChild(host);
        const wrappers = (['line', 'area', 'pie', 'ring'] as ChartType[]).map((type) =>
            mount(Chart, { props: { type, series }, attachTo: host })
        );
        await nextTick();
        const definitions = Array.from(host.querySelectorAll('svg defs [id]'));
        expect(new Set(definitions.map((el) => el.id)).size).toBe(4);
        for (const definition of definitions) {
            const svg = definition.closest('svg')!;
            if (definition.localName === 'mask') {
                const target = svg.querySelector('.animal-chart__entry-sector') as SVGElement;
                expect(target.style.getPropertyValue('--chart-sector-mask')).toContain(`#${definition.id}`);
            } else {
                expect(svg.querySelector('g[clip-path]')!.getAttribute('clip-path')).toBe(`url(#${definition.id})`);
            }
        }
        wrappers.forEach((w) => w.unmount());
        host.remove();
    });

    it.each<Partial<ChartProps>>([
        { type: 'column', animated: false, entryDuration: 1800 },
        { type: 'line', entryDuration: 0 },
        { type: 'gauge', gaugeNeedleAnimation: false, entryDuration: 1800 },
        { type: 'arcbar', arcbarAnimation: false, entryDuration: 1800 },
        { type: 'gauge', gaugeNeedleAnimation: { duration: 0 } },
        { type: 'arcbar', arcbarAnimation: { duration: 0 } },
    ])('关闭动画后 $type 首帧直接呈现最终图形', async (props) => {
        const wrapper = await mountChart({ series, ...props });
        expect(phase(wrapper)).toBe('done');
        await frame();
        await frame();
        expect(phase(wrapper)).toBe('done');
    });

    it('系统偏好减少动态效果时直接呈现最终图形', async () => {
        vi.stubGlobal('matchMedia', (query: string) => ({
            matches: query === '(prefers-reduced-motion: reduce)',
            addEventListener: vi.fn(),
            removeEventListener: vi.fn(),
        }));
        const wrapper = await mountChart({ series, entryDuration: 1800 });
        expect(phase(wrapper)).toBe('done');
    });

    it('入场中切换减少动态效果会马上结束并清理定时器', async () => {
        const preference = Object.assign(new EventTarget(), { matches: false });
        vi.stubGlobal('matchMedia', () => preference);
        const wrapper = await mountChart({ series });
        await runUntilRunning(wrapper);
        expect(phase(wrapper)).toBe('running');
        preference.matches = true;
        preference.dispatchEvent(new Event('change'));
        await nextTick();
        expect(phase(wrapper)).toBe('done');
        expect(vi.getTimerCount()).toBe(0);
    });

    it('首帧与下一帧之间卸载时取消剩余的绘制任务', async () => {
        const wrapper = await mountChart({ series });
        await frame();
        expect(phase(wrapper)).toBe('pending');
        wrapper.unmount();
        expect(vi.getTimerCount()).toBe(0);
    });

    it.each(['gauge', 'arcbar'] as const)('%s 按独立时长结束入场', async (type) => {
        const animation = { duration: 1200 };
        const wrapper = await mountChart({ type, series, gaugeNeedleAnimation: animation, arcbarAnimation: animation });
        await runUntilRunning(wrapper);
        await advance(1199);
        expect(phase(wrapper)).toBe('running');
        await advance(1);
        expect(phase(wrapper)).toBe('done');
    });

    it.each(['gauge', 'arcbar'] as const)('%s 入场中仅在读数改变时切换到更新动画', async (type) => {
        const chart = (value: number): Partial<ChartProps> => {
            const values = type === 'arcbar' ? [40, value] : [value];
            const readings = values.map((reading, index) => ({ name: `水位站${index + 1}`, data: [reading] }));
            return { type, series: readings, entryDuration: 1800 };
        };
        const wrapper = await mountChart(chart(25));
        await runUntilRunning(wrapper);
        await advance(400);
        await wrapper.setProps(chart(25));
        await nextTick();
        expect(phase(wrapper)).toBe('running');
        await wrapper.setProps(chart(78));
        await nextTick();
        expect(phase(wrapper)).toBe('done');
        expect(wrapper.text()).toContain('78');
    });

    it('折线图使用传入的入场时长，无效值回退到默认时长', async () => {
        const wrapper = await mountChart({ type: 'line', series, entryDuration: 1500 });
        await runUntilRunning(wrapper);
        await advance(1499);
        expect(phase(wrapper)).toBe('running');
        await advance(1);
        expect(phase(wrapper)).toBe('done');
        for (const invalid of [-1, NaN, Infinity]) {
            await wrapper.setProps({ entryDuration: invalid });
            await nextTick();
            expect(duration(wrapper)).toBe('800ms');
        }
    });

    it.each([
        ['gauge', 'gaugeNeedleAnimation', '--gauge-needle-duration'],
        ['arcbar', 'arcbarAnimation', '--arcbar-duration'],
    ] as const)('%s 的入场时长独立于后续读数的过渡时长', async (type, option, updateDuration) => {
        const chart = (entryDuration: number): Partial<ChartProps> => ({
            type,
            series,
            entryDuration,
            [option]: { duration: 500 },
        });
        const wrapper = await mountChart(chart(1200));
        expect(duration(wrapper)).toBe('1200ms');
        expect(figureStyle(wrapper).getPropertyValue(updateDuration)).toBe('500ms');
        await runUntilRunning(wrapper);
        await advance(1199);
        expect(phase(wrapper)).toBe('running');
        await advance(1);
        expect(phase(wrapper)).toBe('done');
        await wrapper.setProps(chart(0));
        await nextTick();
        expect(phase(wrapper)).toBe('done');
        expect(figureStyle(wrapper).getPropertyValue(updateDuration)).toBe('500ms');
        await wrapper.setProps(chart(-1));
        await nextTick();
        expect(duration(wrapper)).toBe('500ms');
    });

    it('入场时聚焦可立即结束，悬浮、锁定与恢复图例不会重播', async () => {
        vi.useRealTimers();
        intersectStub();
        const onDataClick = vi.fn();
        const wrapper = await mountChart({ series, onDataClick });
        expect(phase(wrapper)).toBe('pending');
        // 聚焦落到 svg 的捕获监听，立即结束入场。
        await canvas(wrapper).trigger('focus');
        await nextTick();
        expect(phase(wrapper)).toBe('done');
        const mark = canvas(wrapper)
            .findAll('[role="button"]')
            .find((m) => m.attributes('aria-label') === '到访，海岸，24')!;
        await mark.trigger('pointerenter');
        await mark.trigger('click');
        expect(onDataClick).toHaveBeenCalledWith(expect.objectContaining({ dataIndex: 1, value: 24 }));
        expect(mark.attributes('aria-pressed')).toBe('true');
        expect(phase(wrapper)).toBe('done');
        await wrapper
            .findAll('button')
            .find((b) => b.text() === '到访')!
            .trigger('click');
        await wrapper
            .findAll('button')
            .find((b) => b.text() === '恢复全部图例')!
            .trigger('click');
        expect(phase(wrapper)).toBe('done');
    });
});

/** 最后一条用例在真实计时下运行，提供一个不会被触发的 IntersectionObserver 桩。 */
function intersectStub() {
    vi.stubGlobal(
        'IntersectionObserver',
        class {
            observe() {}
            disconnect() {}
        }
    );
}
