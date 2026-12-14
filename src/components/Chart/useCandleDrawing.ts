import { computed, h, ref, toValue, watch, type MaybeRefOrGetter, type VNodeChild } from 'vue';
import { PencilIcon, UndoIcon } from 'naive-icons-vue';
import { Button } from '../Button';
import DrawingEditor, { type Anchor, type TrendLine } from './DrawingEditor';
import type { CandlePlot } from './geometry';
import type { ChartSeries } from './types';

let drawingUid = 0;

/** 把锚点投影到绘图坐标；实时行情移除最早一根 K 线时按日期重定位，重复日期无法唯一定位则隐藏。 */
function position(anchor: Anchor, labels: readonly string[], plot: CandlePlot) {
    let index = anchor.index;
    if (labels[index] !== anchor.label) {
        index = labels.indexOf(anchor.label);
        if (index < 0 || labels.lastIndexOf(anchor.label) !== index) return undefined;
    }
    return {
        x: plot.left + ((index + 0.5) / plot.count) * (plot.right - plot.left),
        y: plot.bottom - ((anchor.price - plot.min) / (plot.max - plot.min)) * (plot.bottom - plot.top),
    };
}

export interface CandleDrawingOptions {
    /** 是否启用趋势线工具 */
    enabled: MaybeRefOrGetter<boolean>;
    /** 价格绘图区；不可用时工具置灰 */
    plot: MaybeRefOrGetter<CandlePlot | undefined>;
    /** 当前系列，用于按日期重定位与重置 */
    series: MaybeRefOrGetter<readonly ChartSeries[]>;
    /** 分类标签 */
    categories: MaybeRefOrGetter<readonly string[] | undefined>;
    /** 数值格式化 */
    format?: (value: number) => string;
}

/** 趋势线绘制：工具按钮、已画线条与绘制中的编辑器。 */
export function useCandleDrawing({ enabled, plot, series, categories, format = String }: CandleDrawingOptions) {
    const clipId = `animal-chart-drawing-${++drawingUid}`;
    const trigger = ref<HTMLButtonElement | null>(null);
    const previousIdentity = ref<string | null>(null);
    const editing = ref(false);
    const lines = ref<readonly TrendLine[]>([]);

    const enabledValue = computed(() => toValue(enabled));
    const plotValue = computed(() => toValue(plot));
    const seriesValue = computed(() => toValue(series));
    const categoriesValue = computed(() => toValue(categories));

    const identity = computed(() =>
        enabledValue.value ? JSON.stringify(seriesValue.value.map((entry) => entry.name)) : null
    );
    const available = computed(() => enabledValue.value && Boolean(plotValue.value));
    const active = computed(() => available.value && editing.value);
    const count = computed(() => (enabledValue.value ? (plotValue.value?.count ?? 0) : 0));
    const labels = computed(() =>
        Array.from({ length: count.value }, (_, i) => {
            const category = categoriesValue.value?.[i];
            if (category !== undefined) return category;
            for (const entry of seriesValue.value) {
                const datum = entry.data[i];
                if (datum && typeof datum === 'object' && datum.name !== undefined) return datum.name;
            }
            return String(i + 1);
        })
    );

    // 工具不可用时收起编辑态；系列名变化时清空已画趋势线。
    watch(
        [available, editing, identity],
        () => {
            if (!available.value && editing.value) editing.value = false;
            if (identity.value === null) return;
            if (previousIdentity.value !== null && identity.value !== previousIdentity.value) {
                editing.value = false;
                lines.value = lines.value.length ? [] : lines.value;
            }
            previousIdentity.value = identity.value;
        },
        { immediate: true, flush: 'post' }
    );

    const finish = (line?: TrendLine) => {
        if (line) lines.value = [...lines.value, line];
        editing.value = false;
        trigger.value?.focus({ preventScroll: true });
    };

    const visible = computed(() => {
        const currentPlot = plotValue.value;
        if (!enabledValue.value || !currentPlot) return [];
        return lines.value.flatMap((line) => {
            const from = position(line[0], labels.value, currentPlot);
            const to = position(line[1], labels.value, currentPlot);
            return from && to ? [{ line, from, to }] : [];
        });
    });

    const controls = computed<VNodeChild>(() => {
        if (!enabledValue.value) return null;
        return h('div', { class: 'animal-chart__drawing-tools', role: 'group', 'aria-label': '趋势线工具' }, [
            h(
                Button,
                {
                    size: 'small',
                    disabled: !available.value,
                    onClick: (event: MouseEvent) => {
                        trigger.value = event.currentTarget as HTMLButtonElement;
                        editing.value = !active.value;
                    },
                },
                {
                    icon: () => h(PencilIcon, { size: 15 }),
                    default: () => (active.value ? '取消划线' : '绘制趋势线'),
                }
            ),
            h(
                Button,
                {
                    type: 'text',
                    size: 'small',
                    disabled: active.value || lines.value.length === 0,
                    onClick: () => {
                        lines.value = lines.value.slice(0, -1);
                    },
                },
                {
                    icon: () => h(UndoIcon, { size: 15 }),
                    default: () => '撤销趋势线',
                }
            ),
            active.value
                ? h('span', { class: 'animal-chart__drawing-hint' }, '依次点击起点和终点，或用方向键移动、回车确认。')
                : null,
        ]);
    });

    const overlay = computed<VNodeChild[]>(() => {
        const currentPlot = plotValue.value;
        if (!enabledValue.value || !currentPlot || !(active.value || visible.value.length > 0)) return [];
        return [
            h('defs', { key: 'clip' }, [
                h('clipPath', { id: clipId }, [
                    h('rect', {
                        x: currentPlot.left,
                        y: currentPlot.top,
                        width: currentPlot.right - currentPlot.left,
                        height: currentPlot.bottom - currentPlot.top,
                    }),
                ]),
            ]),
            // 点击成交量区的 SVG 数据点可以抢走键盘焦点，即使它的 tabindex 为 -1。
            active.value
                ? h('rect', {
                      key: 'shield',
                      width: '100%',
                      height: '100%',
                      fill: 'transparent',
                      'aria-hidden': 'true',
                      onPointerdown: (event: PointerEvent) => event.preventDefault(),
                      onClick: (event: MouseEvent) => event.stopPropagation(),
                  })
                : null,
            // SVG 属性名区分大小写，clip-path 写成 clipPath 时浏览器不会识别。
            h('g', { key: 'lines', 'clip-path': `url(#${clipId})` }, [
                ...visible.value.map(({ line, from, to }, i) =>
                    h('line', {
                        key: i,
                        class: 'animal-chart__drawing-line',
                        x1: from.x,
                        y1: from.y,
                        x2: to.x,
                        y2: to.y,
                        role: 'img',
                        'aria-label': `趋势线，${line[0].label} ${format(line[0].price)} 至 ${line[1].label} ${format(line[1].price)}`,
                    })
                ),
                active.value
                    ? h(DrawingEditor, {
                          plot: currentPlot,
                          project: (anchor: Anchor) => position(anchor, labels.value, currentPlot),
                          labels: labels.value,
                          format,
                          onFinish: finish,
                      })
                    : null,
            ]),
        ];
    });

    return { active, controls, overlay, cancel: () => finish() };
}
