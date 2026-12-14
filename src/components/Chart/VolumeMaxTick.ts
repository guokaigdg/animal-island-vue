import { defineComponent, h, onBeforeUnmount, onMounted, ref, watch } from 'vue';

/**
 * 成交量副图的最大刻度：文字右对齐在绘图区左侧，窄画布下可能溢出到负坐标。
 * 渲染后用 getBBox 测量，放不下就保持隐藏。
 */
export default defineComponent({
    name: 'VolumeMaxTick',
    props: {
        /** 文字横坐标 */
        x: { type: Number, required: true },
        /** 文字纵坐标 */
        y: { type: Number, required: true },
        /** 已格式化的刻度文本 */
        label: { type: String, required: true },
    },
    setup(props) {
        const root = ref<SVGTextElement | null>(null);
        let observer: ResizeObserver | undefined;

        const measure = () => {
            const element = root.value;
            if (!element) return;
            const box = element.getBBox?.();
            if (box && box.width > 0 && box.x >= 0) element.removeAttribute('visibility');
            else element.setAttribute('visibility', 'hidden');
        };

        onMounted(() => {
            measure();
            // 隐藏刻度仍参与布局，字体加载或主题变更后即可重新测量。
            if (typeof ResizeObserver !== 'undefined' && root.value) {
                observer = new ResizeObserver(measure);
                observer.observe(root.value);
            }
        });
        onBeforeUnmount(() => observer?.disconnect());
        watch(() => [props.label, props.x] as const, measure, { flush: 'post' });

        return () =>
            h('text', { ref: root, x: props.x, y: props.y, 'text-anchor': 'end', visibility: 'hidden' }, props.label);
    },
});
