import { describe, expect, it } from 'vitest';
import { mount, type VueWrapper } from '@vue/test-utils';
import { defineComponent, h, type PropType } from 'vue';
import { volumeAxes, type VolumePane } from './CandleStudies';

/** 把成交量刻度挂进一个真实 svg，getBBox 才能拿到可测量的元素。 */
const Harness = defineComponent({
    props: {
        pane: { type: Object as PropType<VolumePane>, required: true },
        left: { type: Number, required: true },
        right: { type: Number, required: true },
        width: { type: Number, required: true },
    },
    setup(props) {
        return () => h('svg', { width: props.width }, [volumeAxes(props.pane, props.left, props.right, true)]);
    },
});

const textOf = (wrapper: VueWrapper, content: string) =>
    wrapper.findAll('text').find((node) => node.text() === content);

describe('K 线成交量刻度', () => {
    it('按 SVG 中文字的实际宽度隐藏或显示上方刻度', async () => {
        const original = Object.getOwnPropertyDescriptor(SVGElement.prototype, 'getBBox');
        Object.defineProperty(SVGElement.prototype, 'getBBox', {
            configurable: true,
            value(this: SVGTextElement) {
                const width = this.textContent === '0.0001234' ? 49 : 7;
                return new DOMRect(Number(this.getAttribute('x')) - width, 0, width, 11);
            },
        });
        try {
            const pane: VolumePane = { priceBottom: 160, top: 182, bottom: 230, max: 0.0001234 };
            const wrapper = mount(Harness, { props: { pane, left: 42, right: 173, width: 190 } });
            expect(textOf(wrapper, '0.0001234')!.attributes('visibility')).toBe('hidden');
            expect(textOf(wrapper, '0')).toBeTruthy();

            await wrapper.setProps({ left: 62, right: 256, width: 280 });
            expect(textOf(wrapper, '0.0001234')!.attributes('visibility')).toBeUndefined();

            await wrapper.setProps({ pane: { ...pane, max: 8 }, left: 42, right: 173, width: 190 });
            expect(textOf(wrapper, '8')!.attributes('visibility')).toBeUndefined();
        } finally {
            if (original) Object.defineProperty(SVGElement.prototype, 'getBBox', original);
            else Reflect.deleteProperty(SVGElement.prototype, 'getBBox');
        }
    });
});
