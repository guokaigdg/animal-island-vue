<script setup lang="ts" generic="T extends TableRecord">
import { computed, ref, useAttrs, isVNode, type CSSProperties, type VNode } from 'vue';
import Pagination from '../Pagination/Pagination.vue';
import type { TableColumn, TableRecord, TableRowAttributes, TablePagination } from './types';

const attrs = useAttrs();

const props = withDefaults(
    defineProps<{
        columns?: TableColumn<T>[];
        dataSource?: T[];
        rowKey?: string | ((record: T) => string);
        striped?: boolean;
        showHeader?: boolean;
        rowClassName?: string | ((record: T, index: number) => string);
        onRow?: (record: T, index: number) => TableRowAttributes;
        loading?: boolean;
        emptyText?: string;
        scroll?: { x?: number | string; y?: number | string };
        /** 分页配置；传入对象开启客户端分页，false 或缺省不分页（total 由 Table 内部按数据量计算，无需传入） */
        pagination?: false | TablePagination;
        /** 额外的 class（React 端为 className，作用于 <table> 元素） */
        className?: string;
        /** 透传到最外层滚动容器的内联样式 */
        style?: CSSProperties;
    }>(),
    {
        columns: () => [] as TableColumn<T>[],
        dataSource: () => [] as T[],
        rowKey: 'key',
        striped: true,
        showHeader: true,
        loading: false,
        emptyText: '暂无数据',
    }
);

const emit = defineEmits<{
    (e: 'change', page: number, pageSize: number): void;
}>();

defineSlots<{
    [key: `cell-${string}`]: (scope: { value: unknown; record: T; index: number }) => unknown;
    [key: `header-${string}`]: (scope: { column: TableColumn<T> }) => unknown;
    empty?: () => unknown;
}>();

function getRowKey(record: T, index: number): string {
    if (typeof props.rowKey === 'function') return props.rowKey(record);
    const v = (record as TableRecord)[props.rowKey];
    return v !== null && v !== undefined ? String(v) : String(index);
}

function getRowClassName(record: T, index: number): string {
    const classNames: string[] = ['animal-table__row'];
    if (props.striped && index % 2 === 1) {
        classNames.push('animal-table__row--striped');
    }
    if (props.rowClassName) {
        if (typeof props.rowClassName === 'function') {
            classNames.push(props.rowClassName(record, index));
        } else {
            classNames.push(props.rowClassName);
        }
    }
    return classNames.filter(Boolean).join(' ');
}

function cellAlign(c: TableColumn<T>): CSSProperties['textAlign'] {
    return c.align ?? 'left';
}

function renderCustom(col: TableColumn<T>, record: T, index: number): VNode | string | number | null {
    if (!col.render) return null;
    const value = col.dataIndex ? (record as TableRecord)[col.dataIndex] : undefined;
    return col.render(value, record, index);
}

// React 端 scroll 仅用于切换 scrollable 类（overflow 由 CSS 控制），不单独按 x/y 设置 maxHeight
const wrapperStyle = computed<CSSProperties>(() => ({ ...props.style }));

// React 端：scroll 存在时 wrapper 加 scrollable 类（overflow-x/y 双向 auto，与 React table.module.less 对齐）
const wrapperClass = computed(() =>
    ['animal-table-wrapper', props.scroll ? 'animal-table-wrapper--scrollable' : ''].filter(Boolean)
);

// ---------- 客户端分页 ----------
// pagination.current / pagination.pageSize 受控时优先，否则走内部状态（初值取 default*）
const paginated = computed(() => props.pagination !== false && props.pagination !== undefined);
const paginationConfig = computed<TablePagination>(() => (props.pagination ? props.pagination : {}));
const innerPage = ref(props.pagination ? (props.pagination.defaultCurrent ?? 1) : 1);
const innerPageSize = ref(props.pagination ? (props.pagination.defaultPageSize ?? 10) : 10);
const pageSize = computed(() =>
    paginated.value ? (paginationConfig.value.pageSize ?? innerPageSize.value) : props.dataSource.length
);
const pageCount = computed(() => Math.max(1, Math.ceil(props.dataSource.length / Math.max(1, pageSize.value))));
const currentPage = computed(() =>
    paginated.value ? Math.min(paginationConfig.value.current ?? innerPage.value, pageCount.value) : 1
);
const pageData = computed(() =>
    paginated.value
        ? props.dataSource.slice((currentPage.value - 1) * pageSize.value, currentPage.value * pageSize.value)
        : props.dataSource
);

function handlePaginationChange(page: number, size: number) {
    if (paginationConfig.value.current === undefined) innerPage.value = page;
    if (paginationConfig.value.pageSize === undefined) innerPageSize.value = size;
    emit('change', page, size);
}
</script>

<template>
    <div :class="wrapperClass" :style="wrapperStyle" v-bind="attrs">
        <table
            class="animal-table"
            :class="{ 'animal-table--loading': loading, [props.className ?? '']: !!props.className }"
        >
            <thead v-if="showHeader" class="animal-table__head">
                <tr class="animal-table__head-row">
                    <th
                        v-for="(col, i) in columns"
                        :key="i"
                        class="animal-table__th"
                        :style="{
                            width: typeof col.width === 'number' ? col.width + 'px' : col.width,
                            textAlign: cellAlign(col),
                            ...col.style,
                        }"
                    >
                        <component :is="typeof col.title === 'function' ? col.title : 'span'">
                            <template v-if="typeof col.title !== 'function'">
                                {{ col.title }}
                            </template>
                        </component>
                    </th>
                </tr>
            </thead>
            <tbody class="animal-table__body">
                <tr v-if="dataSource.length === 0">
                    <td :colspan="columns.length || 1" class="animal-table__empty-cell">
                        <div class="animal-table__empty">
                            <slot name="empty">
                                <svg viewBox="0 0 24 24" width="48" height="48" class="animal-table__empty-icon">
                                    <path
                                        fill="currentColor"
                                        d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V5h14v14zM7 10h2v7H7zm4-3h2v10h-2zm4 6h2v4h-2z"
                                    />
                                </svg>
                                <component :is="emptyText" v-if="isVNode(emptyText)" />
                                <span v-else>{{ emptyText }}</span>
                            </slot>
                        </div>
                    </td>
                </tr>
                <tr
                    v-for="(record, index) in pageData"
                    v-else
                    :key="getRowKey(record, index)"
                    :class="getRowClassName(record, index)"
                    v-bind="onRow ? onRow(record, index) : {}"
                >
                    <td
                        v-for="(col, ci) in columns"
                        :key="ci"
                        class="animal-table__cell"
                        :style="{ textAlign: cellAlign(col), ...col.style }"
                    >
                        <slot
                            v-if="col.dataIndex && $slots[`cell-${col.dataIndex}`]"
                            :name="`cell-${col.dataIndex}`"
                            :value="(record as TableRecord)[col.dataIndex]"
                            :record="record"
                            :index="index"
                        />
                        <template v-else-if="col.render">
                            <component :is="() => renderCustom(col, record, index)" />
                        </template>
                        <template v-else>
                            {{ col.dataIndex ? (record as TableRecord)[col.dataIndex] : '' }}
                        </template>
                    </td>
                </tr>
            </tbody>
        </table>
        <div v-if="paginated" class="animal-table__pagination">
            <Pagination
                v-bind="paginationConfig"
                :total="dataSource.length"
                :current="currentPage"
                :page-size="pageSize"
                @change="handlePaginationChange"
            />
        </div>
        <div v-if="loading" class="animal-table__loader">
            <div class="animal-table__spinner">
                <svg viewBox="0 0 50 50" width="40" height="40">
                    <circle
                        cx="25"
                        cy="25"
                        r="20"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="4"
                        stroke-linecap="round"
                        stroke-dasharray="31.4 31.4"
                    />
                </svg>
            </div>
        </div>
    </div>
</template>

<style lang="less" scoped>
@import '@/styles/variables.less';

.animal-table-wrapper {
    position: relative;
    width: 100%;
    background: var(--animal-table-background);
    border-radius: 20px;
    padding: 6px;
    box-sizing: border-box;

    // 对齐 React 端 scrollable：scroll 存在时双向可滚动（React 不按 x/y 单独控制）
    &--scrollable {
        overflow-x: auto;
        overflow-y: auto;
    }
}

.animal-table {
    width: 100%;
    border-collapse: separate;
    border-spacing: 0;
    font-family: @font-family;

    &--loading {
        opacity: 0.7;
        pointer-events: none;
    }

    &__head {
        background: var(--animal-table-background);
    }

    &__head-row {
        position: relative;
    }

    &__th {
        padding: 16px 20px;
        font-size: @font-size-base;
        font-weight: 700;
        color: var(--animal-table-color);
        white-space: nowrap;
        letter-spacing: 0.02em;
        background: transparent;
    }

    &__body {
        background: var(--animal-table-background);
    }

    &__empty-cell {
        padding: 60px 20px;
        text-align: center;
    }

    &__empty {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 16px;
        color: var(--animal-text-color-secondary);
        font-size: @font-size-base;
    }

    &__empty-icon {
        opacity: 0.5;
    }

    &__row {
        position: relative;

        &--striped {
            background: color-mix(in srgb, var(--animal-bg-color) 60%, transparent);
        }

        &:hover {
            background-color: var(--animal-table-row-hover);
            border-radius: 30px;
        }
    }

    &__head-row::after,
    &__row::after {
        content: '';
        position: absolute;
        left: 20px;
        right: 20px;
        bottom: 0;
        height: 1px;
        background: repeating-linear-gradient(
            90deg,
            var(--animal-bg-color-secondary) 0,
            var(--animal-bg-color-secondary) 6px,
            transparent 6px,
            transparent 12px
        );
    }

    &__row:last-child::after {
        display: none;
    }

    &__row:hover::after {
        opacity: 0;
    }

    &__cell {
        padding: 14px 20px;
        font-size: @font-size-base;
        font-weight: 500;
        color: var(--animal-table-color);
        line-height: 1.6;
        transition: all 0.25s @motion-ease;
    }

    &__pagination {
        display: flex;
        justify-content: flex-end;
        padding: 10px 16px 8px;
    }

    &__loader {
        position: absolute;
        inset: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        background: color-mix(in srgb, var(--animal-table-background) 80%, transparent);
        backdrop-filter: blur(2px);
    }

    &__spinner {
        color: @primary-color;
        animation: animal-table-spin 1s linear infinite;

        svg {
            display: block;
        }

        circle {
            animation: animal-table-dash 1.5s ease-in-out infinite;
        }
    }
}

@keyframes animal-table-spin {
    to {
        transform: rotate(360deg);
    }
}
@keyframes animal-table-dash {
    0% {
        stroke-dasharray: 1, 150;
        stroke-dashoffset: 0;
    }
    50% {
        stroke-dasharray: 90, 150;
        stroke-dashoffset: -35;
    }
    100% {
        stroke-dasharray: 90, 150;
        stroke-dashoffset: -124;
    }
}
</style>
