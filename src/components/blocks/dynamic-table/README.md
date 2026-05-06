### dynamic-table

`dynamic-table` 是一个面向业务列表场景的表格组件，基于 `@tanstack/react-table` 封装，内置了常见后台列表能力：

- 搜索表单
- 工具栏操作
- 列显隐
- 分页
- 多选
- 索引列
- 操作列
- 全屏
- 远程请求和本地数据两种模式
- 移动端与窄屏适配

## 适用场景

适合需要快速搭建后台列表页的场景，例如：

- 用户列表
- 订单列表
- 内容管理列表
- 配置项管理列表

如果页面需要「搜索 + 分页 + 批量操作 + 行操作」，优先考虑使用该组件。

## 功能概览

### 1. 列配置

通过 `columns` 配置表头、列宽、固定列和自定义渲染。

### 2. 索引列

通过 `showIndex` 开启索引列，默认固定在左侧，默认宽度为 `60`。

### 3. 操作列

支持两种方式：

- 直接通过 `render` 自定义渲染
- 通过 `actions` 配置标准操作列，由内置 `TableAction` 渲染

### 4. 数据模式

支持两种数据来源：

- `data`：本地静态数据
- `dataRequest`：远程异步请求

当同时传入 `data` 和 `dataRequest` 时，会优先使用 `data`。

### 5. 搜索表单

支持两种方式生成搜索项：

- 通过 `searchConfig` 显式配置
- 通过列配置中的 `formItemProps` 自动生成

### 6. 工具栏

`toolbar` 支持以下按钮：

- 新增
- 删除
- 导入
- 导出

### 7. 表格设置

`settings` 当前支持：

- 刷新
- 全屏 / 退出全屏
- 列显示 / 隐藏

### 8. 分页

默认开启分页，可通过 `pagination={false}` 或 `pageable={false}` 关闭。

### 9. 多选

通过 `selectable` 开启复选框选择，支持批量删除等场景。

## 快速开始

### 基础示例

```tsx
import { useRef } from 'react';
import DynamicTable from '@/components/blocks/dynamic-table';
import type {
  DynamicTableProps,
  TableColumn,
  TableRef
} from '@/components/blocks/dynamic-table/types';

interface UserRecord {
  id: string;
  name: string;
  role: string;
  status: number;
}

const columns: TableColumn<UserRecord>[] = [
  {
    key: 'id',
    title: 'ID',
    width: 80
  },
  {
    key: 'name',
    title: '姓名'
  },
  {
    key: 'role',
    title: '角色',
    width: 160,
    render: (value) => <span className="text-blue-500">{String(value)}</span>
  },
  {
    key: 'status',
    title: '状态',
    width: 120,
    render: (value) => (Number(value) === 1 ? '启用' : '禁用')
  }
];

export default function UserTableDemo() {
  const tableRef = useRef<TableRef<UserRecord>>(null);

  const loadData: DynamicTableProps<UserRecord>['dataRequest'] = async (params) => {
    console.log('request params:', params);

    return {
      data: [
        { id: '1', name: '张三', role: 'Admin', status: 1 },
        { id: '2', name: '李四', role: 'Editor', status: 0 }
      ],
      total: 2
    };
  };

  return (
    <DynamicTable<UserRecord>
      ref={tableRef}
      rowKey="id"
      columns={columns}
      dataRequest={loadData}
      showIndex
      selectable
      searchConfig={{
        name: {
          label: '姓名',
          type: 'input',
          placeholder: '请输入姓名'
        },
        status: {
          label: '状态',
          type: 'select',
          options: [
            { label: '启用', value: 1 },
            { label: '禁用', value: 0 }
          ]
        }
      }}
      toolbar={{
        add: true,
        delete: true,
        export: true
      }}
      settings={{
        refresh: true,
        fullscreen: true,
        columnVisibility: true
      }}
      onAdd={() => console.log('新增')}
      onDelete={(rows) => console.log('删除选中行:', rows)}
      onExport={() => console.log('导出')}
    />
  );
}
```

## 常用属性

### `DynamicTableProps`

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `columns` | 表格列配置 | `TableColumn<TData>[]` | 必填 |
| `data` | 本地数据 | `TData[]` | - |
| `dataRequest` | 远程请求函数 | `(params) => Promise<TData[] \| Response>` | - |
| `rowKey` | 行唯一标识 | `keyof TData \| (record, index) => string` | 行索引 |
| `showIndex` | 是否显示索引列 | `boolean` | `false` |
| `selectable` | 是否开启多选 | `boolean` | `false` |
| `toolbar` | 工具栏按钮配置 | `{ add, delete, import, export }` | - |
| `settings` | 表格设置配置 | `{ refresh, fullscreen, columnVisibility }` | 内部默认开启 |
| `searchConfig` | 搜索表单配置 | `Record<string, SearchFieldConfig>` | - |
| `searchParams` | 额外查询参数 | `Record<string, any>` | - |
| `pagination` | 分页配置，传 `false` 可关闭 | `PaginationProps \| false` | 开启 |
| `pageable` | 是否分页 | `boolean` | `true` |
| `immediate` | 是否首次自动请求 | `boolean` | `true` |
| `fetchConfig` | 请求字段映射配置 | `Partial<typeof tableConfig.fetchConfig>` | 见下文 |
| `onAdd` | 点击新增回调 | `() => void` | - |
| `onDelete` | 点击删除回调，返回选中行 | `(selectedRows) => void` | - |
| `onImport` | 点击导入回调 | `() => void` | - |
| `onExport` | 点击导出回调 | `() => void` | - |

### `TableColumn`

| 属性 | 说明 | 类型 |
| --- | --- | --- |
| `key` | 列字段名 | `string` |
| `title` | 列标题 | `React.ReactNode` |
| `width` | 列宽，单位 `px` | `number` |
| `fixed` | 固定列位置 | `'left' \| 'right'` |
| `hidden` | 初始是否隐藏 | `boolean` |
| `formItemProps` | 自动生成搜索项配置 | `SearchFieldConfig` |
| `actions` | 标准操作列配置函数 | `(params, context) => ActionItem[]` |
| `render` | 自定义单元格渲染 | `(value, record, index) => React.ReactNode` |

## 搜索配置

### 显式配置 `searchConfig`

```tsx
searchConfig={{
  keyword: {
    label: '关键词',
    type: 'input',
    placeholder: '请输入关键词'
  },
  status: {
    label: '状态',
    type: 'select',
    options: [
      { label: '启用', value: 1 },
      { label: '禁用', value: 0 }
    ]
  }
}}
```

### 从列配置自动生成

```tsx
const columns: TableColumn<UserRecord>[] = [
  {
    key: 'name',
    title: '姓名',
    formItemProps: {
      label: '姓名',
      type: 'input',
      placeholder: '请输入姓名'
    }
  },
  {
    key: 'status',
    title: '状态',
    formItemProps: {
      label: '状态',
      type: 'select',
      options: [
        { label: '启用', value: 1 },
        { label: '禁用', value: 0 }
      ]
    }
  }
];
```

说明：

- 当传入 `searchConfig` 时，优先使用 `searchConfig`
- 未传 `searchConfig` 时，会从 `columns[].formItemProps` 自动提取
- 搜索项超过 `4` 个时，表单会自动支持展开 / 收起
- 提交搜索时，会自动过滤空字符串、`null` 和 `undefined`

## 远程请求

### 请求参数

默认会自动拼接分页参数：

```ts
{
  pageNum: 1,
  pageSize: 10,
  ...searchParams,
  ...searchFormValues
}
```

默认字段映射如下：

```ts
{
  pageField: 'pageNum',
  sizeField: 'pageSize',
  listField: ['data', 'rows'],
  totalField: 'total'
}
```

如果后端返回结构不同，可通过 `fetchConfig` 覆盖：

```tsx
<DynamicTable
  columns={columns}
  dataRequest={loadData}
  fetchConfig={{
    pageField: 'page',
    sizeField: 'size',
    listField: ['list', 'items'],
    totalField: 'totalCount'
  }}
/>
```

### 返回值格式

`dataRequest` 支持以下返回形式：

```ts
return [
  { id: '1', name: '张三' }
];
```

或：

```ts
return {
  data: [{ id: '1', name: '张三' }],
  total: 1
};
```

也支持通过 `fetchConfig.listField` 指定其他列表字段名。

## 操作列

如果希望使用统一样式的行操作，推荐使用 `actions`：

```tsx
import { ColumnKeyFlag } from '@/components/blocks/dynamic-table/types/enums';

const columns: TableColumn<UserRecord>[] = [
  {
    key: 'name',
    title: '姓名'
  },
  {
    key: ColumnKeyFlag.ACTION,
    title: '操作',
    width: 220,
    fixed: 'right',
    actions: ({ record }) => [
      {
        label: '查看',
        click: async () => {
          console.log('查看', record);
        }
      },
      {
        label: '删除',
        popConfirm: {
          title: '确认删除该记录吗？',
          content: '删除后不可恢复',
          onConfirm: () => {
            console.log('确认删除', record);
          }
        }
      }
    ]
  }
];
```

`ActionItem` 当前支持的常用能力：

- `click`
- `disabled`
- `tooltip`
- `popConfirm`
- `dropdown`
- `icon`

## useTable

`useTable` 用于在组件外部获取表格实例，适合以下场景：

- 外部按钮触发表格刷新
- 动态修改表格属性
- 在弹窗、Tabs、复杂页面中统一管理表格行为

```tsx
import { useTable } from '@/components/blocks/dynamic-table/hooks/useTable';
import type { TableColumn } from '@/components/blocks/dynamic-table/types';

interface UserRecord {
  id: string;
  name: string;
}

export default function HooksTableDemo() {
  const [TableComponent, tableInstance] = useTable<UserRecord>();

  const columns: TableColumn<UserRecord>[] = [
    { key: 'id', title: 'ID', width: 100 },
    { key: 'name', title: '姓名' }
  ];

  return (
    <div className="space-y-4">
      <button
        onClick={() => tableInstance.reload(true)}
        className="rounded bg-blue-500 px-4 py-2 text-white"
      >
        刷新并回到第一页
      </button>

      <button
        onClick={() =>
          tableInstance.setProps({
            selectable: true
          })
        }
        className="rounded bg-slate-700 px-4 py-2 text-white"
      >
        动态开启多选
      </button>

      <TableComponent
        rowKey="id"
        columns={columns}
        dataRequest={async () => ({
          data: [{ id: '1', name: '张三' }],
          total: 1
        })}
      />
    </div>
  );
}
```

表格实例能力：

- `reload(resetPageIndex?: boolean)`：重新加载数据
- `setProps(partialProps)`：运行时更新部分属性

## 列宽与固定列说明

为保证展示效果，建议遵循以下规则：

- 列宽单位统一使用 `px`
- 固定列 `fixed: 'left' | 'right'` 时，务必设置 `width`
- 建议至少保留一列不设置宽度，让其自动占满剩余空间
- 当内容宽度大于设定宽度时，列宽可能会被内容撑开
- 列较多时，组件会自动出现横向滚动

## 建议用法

- 优先给 `rowKey` 传真实业务主键，避免选择状态错乱
- 纯展示场景优先使用 `data`
- 列表页优先使用 `dataRequest + searchConfig + toolbar + settings`
- 需要统一行操作交互时优先使用 `actions`
- 需要从外部控制表格时使用 `useTable`
