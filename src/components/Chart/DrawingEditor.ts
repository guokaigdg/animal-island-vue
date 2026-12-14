import { defineComponent, h, onMounted, ref, type PropType } from 'vue';
import type { CandlePlot } from './geometry';

export type Anchor = { index: number; label: string; price: number };
export type TrendLine = readonly [Anchor, Anchor];

/**
 * 趋势线绘制：指针移动定位锚点，点击或回车确认起点与终点，
 * 方向键可逐格移动，Esc 取消。
 */
export default defineComponent({
    name: 'DrawingEditor',
    props: {
        /** 标注使用的价格绘图区 */
        plot: { type: Object as PropType<CandlePlot>, required: true },
        /** 把锚点投影到绘图坐标；无法定位时返回 undefined */
        project: {
            type: Function as PropType<(anchor: Anchor) => { x: number; y: number } | undefined>,
            required: true,
        },
        /** 每个下标对应的分类标签 */
        labels: { type: Array as PropType<readonly string[]>, required: true },
        /** 数值格式化 */
        format: { type: Function as PropType<(value: number) => string>, required: true },
        /** 完成（带线）或取消（不带参） */
        onFinish: { type: Function as PropType<(line?: TrendLine) => void>, required: true },
    },
    setup(props) {
        const surface = ref<SVGRectElement | null>(null);
        const start = ref<Anchor | undefined>(undefined);
        const cursor = ref({ index: Math.floor(props.plot.count / 2), price: (props.plot.max + props.plot.min) / 2 });

        const anchorAt = (index: number, price: number): Anchor => {
            const slot = Math.max(0, Math.min(props.plot.count - 1, index));
            return {
                index: slot,
                label: props.labels[slot],
                price: Math.max(props.plot.min, Math.min(props.plot.max, price)),
            };
        };

        const cursorAnchor = () => anchorAt(cursor.value.index, cursor.value.price);
        const cursorPoint = () => props.project(cursorAnchor())!;
        const startPoint = () => (start.value ? props.project(start.value) : undefined);

        const pick = (anchor: Anchor) => {
            cursor.value = anchor;
            const from = startPoint();
            if (!start.value || !from) start.value = anchor;
            else if (from.x !== props.project(anchor)!.x || anchor.price !== start.value.price)
                props.onFinish([start.value, anchor]);
        };

        const pointerAnchor = (event: MouseEvent): Anchor | undefined => {
            const rect = (event.currentTarget as SVGRectElement).getBoundingClientRect();
            if (!rect.width || !rect.height) return undefined;
            return anchorAt(
                Math.floor(((event.clientX - rect.left) / rect.width) * props.plot.count),
                props.plot.max - ((event.clientY - rect.top) / rect.height) * (props.plot.max - props.plot.min)
            );
        };

        onMounted(() => {
            surface.value?.focus({ preventScroll: true });
        });

        return () => {
            const from = startPoint();
            const to = cursorPoint();
            const anchor = cursorAnchor();
            return [
                from
                    ? h('g', { key: 'preview', class: 'animal-chart__drawing-preview', 'aria-hidden': 'true' }, [
                          h('line', { x1: from.x, y1: from.y, x2: to.x, y2: to.y }),
                          h('circle', { cx: from.x, cy: from.y, r: 3.5 }),
                      ])
                    : null,
                h('circle', {
                    key: 'cursor',
                    class: 'animal-chart__drawing-cursor',
                    cx: to.x,
                    cy: to.y,
                    r: 4,
                    'aria-hidden': 'true',
                }),
                h('rect', {
                    key: 'surface',
                    ref: surface,
                    class: 'animal-chart__drawing-surface',
                    x: props.plot.left,
                    y: props.plot.top,
                    width: props.plot.right - props.plot.left,
                    height: props.plot.bottom - props.plot.top,
                    role: 'button',
                    // SVG 属性名区分大小写，tabindex 写成 tabIndex 时浏览器与 jsdom 都不会识别为可聚焦。
                    tabindex: 0,
                    'aria-label': `选择${from ? '终点' : '起点'}，${anchor.label}，价格 ${props.format(anchor.price)}。方向键移动，回车确认，Esc 取消`,
                    onPointermove: (event: PointerEvent) => {
                        const next = pointerAnchor(event);
                        if (next) cursor.value = next;
                    },
                    onClick: (event: MouseEvent) => {
                        event.stopPropagation();
                        const next = pointerAnchor(event);
                        if (event.button === 0 && next) pick(next);
                    },
                    onKeydown: (event: KeyboardEvent) => {
                        const { index, price } = cursorAnchor();
                        const step = (props.plot.max - props.plot.min) / 100;
                        switch (event.key) {
                            case 'ArrowLeft':
                                cursor.value = anchorAt(index - 1, price);
                                break;
                            case 'ArrowRight':
                                cursor.value = anchorAt(index + 1, price);
                                break;
                            case 'ArrowUp':
                                cursor.value = anchorAt(index, price + step);
                                break;
                            case 'ArrowDown':
                                cursor.value = anchorAt(index, price - step);
                                break;
                            case 'Enter':
                            case ' ':
                                pick(cursorAnchor());
                                break;
                            case 'Escape':
                                props.onFinish();
                                break;
                            default:
                                return;
                        }
                        event.preventDefault();
                        event.stopPropagation();
                    },
                }),
            ];
        };
    },
});
