import { h, type VNodeChild } from 'vue';
import VolumeMaxTick from './VolumeMaxTick';
import { formatChartVolume, isChartVolume, linePath, type DataPoint } from './geometry';

/** MA5 均线颜色，与涨跌配色区分。 */
export const CANDLE_MA_COLOR = 'var(--animal-chart-average)';

export interface VolumePane {
    /** 价格主图的下边界；成交量副图从它下方开始 */
    priceBottom: number;
    top: number;
    bottom: number;
    max?: number;
}

/** 在价格主图下方划出成交量副图，并求出可见数据的最大成交量。 */
export function volumePane(points: DataPoint[], top: number, bottom: number): VolumePane {
    const priceBottom = bottom - Math.max(46, Math.min(96, Math.round((bottom - top) * 0.27)));
    let max: number | undefined;
    for (const point of points) {
        const volume = point.candle?.volume;
        if (isChartVolume(volume)) max = Math.max(max ?? 0, volume);
    }
    return { priceBottom, top: priceBottom + 22, bottom, max };
}

/** 成交量副图的标题、基线与刻度。 */
export function volumeAxes(pane: VolumePane, left: number, right: number, showAxes: boolean): VNodeChild {
    return h('g', { key: 'volume-pane', class: 'chart-grid' }, [
        h('text', { x: left, y: pane.top - 6 }, pane.max === undefined ? '暂无成交量' : '成交量'),
        showAxes
            ? [
                  h('line', { key: 'volume-baseline', x1: left, x2: right, y1: pane.bottom, y2: pane.bottom }),
                  pane.max !== undefined && pane.max > 0
                      ? h(VolumeMaxTick, {
                            key: 'volume-max',
                            x: left - 10,
                            y: pane.top + 4,
                            label: formatChartVolume(pane.max),
                        })
                      : null,
                  pane.max !== undefined && left >= 42
                      ? h('text', { key: 'volume-zero', x: left - 10, y: pane.bottom + 4, 'text-anchor': 'end' }, '0')
                      : null,
              ]
            : null,
    ]);
}

/** 单根成交量柱；零成交量画成基线上的一条线。 */
export function volumeBar(
    pane: VolumePane,
    volume: number | undefined,
    x: number,
    width: number,
    color: string
): VNodeChild {
    if (!isChartVolume(volume)) return null;
    const left = x - width / 2;
    if (volume === 0) {
        return h('line', {
            'data-candle-volume': volume,
            x1: left,
            x2: left + width,
            y1: pane.bottom,
            y2: pane.bottom,
            stroke: color,
        });
    }
    const height = (volume / pane.max!) * (pane.bottom - pane.top);
    return h('rect', {
        'data-candle-volume': volume,
        x: left,
        y: pane.bottom - height,
        width,
        height,
        fill: color,
        'fill-opacity': 0.7,
    });
}

/** MA5 均线；缺测处断开，孤立点用圆点表示。 */
export function movingAverageLine(
    data: DataPoint[],
    xAt: (point: DataPoint) => number,
    yAt: (value: number) => number
): VNodeChild[] {
    const runs: [number, number][][] = [];
    let previous = -2;
    for (const point of data) {
        if (point.candleAverage === undefined) continue;
        if (point.dataIndex !== previous + 1) runs.push([]);
        runs[runs.length - 1].push([xAt(point), yAt(point.candleAverage)]);
        previous = point.dataIndex;
    }
    return runs.map((run, i) =>
        run.length === 1
            ? h('circle', {
                  key: i,
                  'data-candle-ma': '',
                  cx: run[0][0],
                  cy: run[0][1],
                  r: 2.5,
                  fill: CANDLE_MA_COLOR,
              })
            : h('path', {
                  key: i,
                  'data-candle-ma': '',
                  d: linePath(run),
                  fill: 'none',
                  stroke: CANDLE_MA_COLOR,
                  'stroke-width': 2,
                  'stroke-linejoin': 'round',
              })
    );
}
