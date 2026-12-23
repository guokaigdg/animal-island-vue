<script setup lang="ts">
import { ref } from 'vue';
import { Table, Button } from '@';
import type { TableColumn } from '@';
import { sectionStyle, sectionTitleStyle, tagStyle, labelStyle, demoBodyStyle, ApiTable, CodeBlock } from '../tools';
import type { ApiRow } from '../tools';

interface Person extends Record<string, unknown> {
    key: string;
    name: string;
    age: number;
    island: string;
    fruit: string;
    hobby: string;
}

const TABLE_API: ApiRow[] = [
    { prop: 'columns', desc: '表格列配置', type: 'TableColumn[]', defaultVal: '[]' },
    { prop: 'dataSource', desc: '表格数据源', type: 'T[]', defaultVal: '[]' },
    { prop: 'rowKey', desc: '行唯一标识字段名或函数', type: 'string | (record) => string', defaultVal: "'key'" },
    { prop: 'striped', desc: '是否显示斑马纹', type: 'boolean', defaultVal: 'true' },
    { prop: 'showHeader', desc: '是否显示表头', type: 'boolean', defaultVal: 'true' },
    { prop: 'loading', desc: '加载状态', type: 'boolean', defaultVal: 'false' },
    { prop: 'emptyText', desc: '空数据显示文本', type: 'string', defaultVal: "'暂无数据'" },
    {
        prop: 'pagination',
        desc: '分页配置，传入对象开启客户端分页（透传 Pagination 属性）',
        type: 'false | TablePagination',
        defaultVal: 'false',
    },
    { prop: 'slot[cell-{dataIndex}]', desc: '自定义单元格渲染 slot', type: 'slot', defaultVal: '-' },
];

const striped = ref(true);
const loading = ref(false);

const columns: TableColumn<Person>[] = [
    { title: '岛民', dataIndex: 'name', width: 120 },
    { title: '年龄', dataIndex: 'age', width: 80, align: 'center' },
    { title: '岛屿', dataIndex: 'island' },
    { title: '喜欢的水果', dataIndex: 'fruit' },
    { title: '爱好', dataIndex: 'hobby' },
];

const dataSource: Person[] = [
    { key: '1', name: '小鹿', age: 26, island: '彩虹岛', fruit: '苹果', hobby: '音乐' },
    { key: '2', name: '小兔', age: 24, island: '彩虹岛', fruit: '橘子', hobby: '运动' },
    { key: '3', name: '小樱', age: 28, island: '好评岛', fruit: '樱桃', hobby: '唱歌' },
    { key: '4', name: '喻哥', age: 30, island: '月亮岛', fruit: '梨', hobby: '钓鱼' },
    { key: '5', name: '小润', age: 22, island: '摸鱼岛', fruit: '桃子', hobby: '画画' },
];

// 分页示例数据：12 条，配 pagination.defaultPageSize 3
const hobbies = ['音乐', '运动', '唱歌', '钓鱼', '画画'];
const fruits = ['苹果', '橘子', '樱桃', '梨', '桃子', '椰子'];
const islands = ['彩虹岛', '好评岛', '小岛', '摸鱼岛'];
const bigDataSource: Person[] = Array.from({ length: 12 }, (_, i) => ({
    key: String(i + 1),
    name: `岛民${i + 1}号`,
    age: 20 + i,
    island: islands[i % islands.length],
    fruit: fruits[i % fruits.length],
    hobby: hobbies[i % hobbies.length],
}));

const tagStyles: Record<string, { bg: string; color: string }> = {
    音乐: { bg: '#f1ecfa', color: '#9370db' },
    运动: { bg: '#fff1e0', color: '#ff8c00' },
    唱歌: { bg: '#ffeae6', color: '#ff6347' },
    钓鱼: { bg: '#e5f1ff', color: '#1e90ff' },
    画画: { bg: '#ffe9f2', color: '#ff69b4' },
};

function hobbyStyle(hobby: string) {
    const s = tagStyles[hobby] ?? { bg: '#e0f8f5', color: '#19c8b9' };
    return {
        padding: '4px 12px',
        background: `color-mix(in srgb, ${s.bg}, var(--animal-bg-color) var(--animal-pattern-tint))`,
        borderRadius: '20px',
        color: `color-mix(in srgb, ${s.color}, var(--animal-text-color) var(--animal-pattern-text-tint))`,
        fontWeight: 600,
        fontSize: '12px',
    };
}

function handleLoading() {
    loading.value = true;
    setTimeout(() => (loading.value = false), 2000);
}

const code = `<script setup lang="ts">
import { ref } from 'vue';
import { Table } from 'animal-island-vue';
import type { TableColumn } from 'animal-island-vue';

const columns: TableColumn[] = [
    { title: '岛民', dataIndex: 'name', width: 120 },
    { title: '年龄', dataIndex: 'age', width: 80, align: 'center' },
    { title: '爱好', dataIndex: 'hobby' },
];

const data = [
    { key: '1', name: '小鹿', age: 26, hobby: '音乐' },
];

const striped = ref(true);
<\/script>

<template>
    <Table :columns="columns" :data-source="data" :striped="striped">
        <template #cell-hobby="{ value }">
            <span :style="{ padding: '4px 12px', borderRadius: '20px' }">{{ value }}</span>
        </template>
    </Table>
</template>`;
</script>

<template>
    <div :style="sectionStyle">
        <div :style="sectionTitleStyle">Table <span :style="tagStyle">表格</span></div>
        <div :style="labelStyle">数据表格组件，支持斑马纹、边框、加载状态等常用功能。</div>

        <div :style="{ marginBottom: '16px', display: 'flex', gap: '16px', flexWrap: 'wrap' }">
            <Button :type="striped ? 'primary' : 'default'" @click="striped = !striped">
                斑马纹 {{ striped ? '✓' : '✗' }}
            </Button>
            <Button type="primary" :disabled="loading" @click="handleLoading">
                {{ loading ? '加载中...' : '模拟加载' }}
            </Button>
        </div>

        <div :style="{ ...demoBodyStyle, padding: '0', overflow: 'hidden' }">
            <Table :columns="columns" :data-source="dataSource" :striped="striped" :loading="loading">
                <template #cell-hobby="{ value }">
                    <span :style="hobbyStyle(value as string)">{{ value }}</span>
                </template>
            </Table>
        </div>

        <div :style="labelStyle">内置分页（pagination 属性，客户端分页）</div>
        <div :style="{ ...demoBodyStyle, padding: '0', overflow: 'hidden' }">
            <Table
                :columns="columns"
                :data-source="bigDataSource"
                :pagination="{ defaultPageSize: 3, showTotal: true, showSizeChanger: true, pageSizeOptions: [3, 5, 8] }"
            >
                <template #cell-hobby="{ value }">
                    <span :style="hobbyStyle(value as string)">{{ value }}</span>
                </template>
            </Table>
        </div>

        <CodeBlock :code="code" />
        <ApiTable :rows="TABLE_API" />
    </div>
</template>
