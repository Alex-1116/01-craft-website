import tableConfig from './dynamic-table.config';
import type { ActionItem, CustomRenderParams } from './table-action';

/**
 * 搜索字段选项
 * @property label 选项标签
 * @property value 选项值
 */
export interface SearchFieldOption {
  label: string;
  value: string | number | boolean;
}

/**
 * 搜索字段配置
 * @property label 搜索字段标签
 * @property type 搜索字段类型
 * @property options 搜索字段选项
 * @property alwaysShow 是否始终显示
 * @property placeholder 占位符
 * @property fieldNames 字段名配置
 */
export interface SearchFieldConfig {
  label: string;
  type?: string;
  options?: SearchFieldOption[];
  alwaysShow?: boolean;
  placeholder?: string;
  fieldNames?: {
    label?: string;
    value?: string;
    options?: string;
  };
  [key: string]: unknown;
}

/**
 * 搜索配置
 * @property [key] 搜索字段配置
 */
export type SearchConfig = Record<string, SearchFieldConfig>;

/**
 * 表格列配置
 * @property key 列键
 * @property title 列标题
 * @property fixed 固定列
 * @property sortable 是否可排序
 * @property width 列宽度
 * @property hidden 是否隐藏
 * @property formItemProps 表单项配置
 * @property actions 操作项
 * @property render 自定义渲染函数
 */
export interface TableColumn<TData = unknown> {
  key: Extract<keyof TData, string> | string;
  title: React.ReactNode;
  fixed?: 'left' | 'right';
  sortable?: boolean;
  width?: number;
  hidden?: boolean;
  formItemProps?: SearchFieldConfig;
  actions?: (params: CustomRenderParams<TData>, context?: unknown) => ActionItem<TData>[];
  render?: (value: unknown, record: TData, index: number) => React.ReactNode;
}

/**
 * 分页配置
 * @property pageSize 每页数量
 * @property current 当前页
 * @property total 总页数
 * @property selectedCount 选中项数量
 * @property pageSizeOptions 每页数量选项
 * @property onCurrentChange 当前页改变事件
 * @property onPageSizeChange 每页数量改变事件
 * @property onChange 分页改变事件
 */
export interface PaginationProps {
  pageSize?: number;
  current?: number;
  total?: number;
  selectedCount?: number;
  pageSizeOptions?: number[];
  onCurrentChange?: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  onChange?: (page: number, pageSize: number) => void;
}

/**
 * 动态表格查询响应
 * @property data 数据
 * @property rows 数据
 * @property items 数据
 * @property list 数据
 * @property total 总页数
 * @property meta 分页元数据
 */
export interface DynamicTableFetchResponse<TData = unknown> {
  data?: TData[];
  rows?: TData[];
  items?: TData[];
  list?: TData[];
  total?: number;
  meta?: API.PageMeta;
  [key: string]: unknown;
}

/**
 * 动态表格设置
 * @property refresh 是否自动刷新
 * @property fullscreen 是否全屏
 * @property columnResize 是否可调整列宽
 * @property columnVisibility 是否可调整列可见性
 */
export interface DynamicTableSettings {
  refresh?: boolean;
  fullscreen?: boolean;
  columnResize?: boolean;
  columnVisibility?: boolean;
}

/**
 * 动态表格属性
 * @property columns 表格列配置
 * @property data 数据
 * @property showIndex 是否显示索引列
 * @property indexColumnProps 索引列配置
 * @property actionColumnProps 操作列配置
 * @property loading 加载状态
 * @property toolbar 工具栏配置
 * @property settings 动态表格设置
 * @property pageable 是否可分页
 * @property pagination 分页配置
 * @property selectable 是否可选择行
 * @property searchConfig 搜索配置
 * @property searchParams 搜索参数
 * @property dataRequest 数据请求函数
 * @property immediate 是否立即请求数据
 * @property fetchConfig 数据请求配置
 * @property rowKey 行键
 * @property onAdd 添加事件
 * @property onDelete 删除事件
 * @property onImport 导入事件
 * @property onExport 导出事件
 */
export interface DynamicTableProps<TData = unknown> {
  columns: TableColumn<TData>[];
  data?: TData[];
  showIndex?: boolean;
  indexColumnProps?: Partial<TableColumn<TData>>;
  actionColumnProps?: Partial<TableColumn<TData>>;
  loading?: boolean;
  toolbar?: Pick<ToolbarProps, 'add' | 'delete' | 'import' | 'export'>;
  settings?: DynamicTableSettings;
  pageable?: boolean;
  pagination?: PaginationProps | false;
  selectable?: boolean;
  searchConfig?: SearchConfig;
  searchParams?: Record<string, any>;
  dataRequest?: (params: Record<string, any>) => Promise<TData[] | DynamicTableFetchResponse<TData>>;
  immediate?: boolean;
  fetchConfig?: Partial<typeof tableConfig.fetchConfig>;
  rowKey?: Extract<keyof TData, string> | ((record: TData, index: number) => string);
  onAdd?: () => void;
  onDelete?: (selectedRows: TData[]) => void;
  onImport?: () => void;
  onExport?: () => void;
}

/**
 * 动态表格组件 Ref 引用
 * @property setProps 设置表格属性
 * @property reload 重新加载表格数据
 */
export interface TableRef<TData = unknown> {
  setProps: (props: Partial<DynamicTableProps<TData>>) => void;
  reload: (resetPageIndex?: boolean) => Promise<void>;
}

/**
 * 动态表格 Hooks 实例对象
 * @property tableRef 表格组件 Ref 引用
 * @property getTableInstance 获取表格组件 Ref 引用
 * @property setProps 设置表格属性
 * @property reload 重新加载表格数据
 */
export interface TableInstance<TData = unknown> {
  tableRef: React.RefObject<TableRef<TData> | null>;
  getTableInstance: () => TableRef<TData> | null;
  setProps: (props: Partial<DynamicTableProps<TData>>) => void;
  reload: (resetPageIndex?: boolean) => Promise<void>;
}

/**
 * 搜索表单属性
 * @property config 搜索配置
 * @property columns 表格列配置
 * @property onSearch 搜索事件
 * @property loading 加载状态
 * @property size 表单大小
 */
export interface SearchFormProps<TData = unknown> {
  config?: SearchConfig;
  columns?: TableColumn<TData>[];
  onSearch: (values: Record<string, any>) => void;
  loading?: boolean;
  size?: 'sm' | 'default';
}

/**
 * 表格设置属性
 * @property columns 表格列配置
 */
export interface TableSettingsProps extends DynamicTableSettings {
  columns: Array<Pick<TableColumn, 'key' | 'title' | 'hidden'>>;
}

/**
 * 工具栏属性
 * @property add 是否显示添加按钮
 * @property delete 是否显示删除按钮
 * @property import 是否显示导入按钮
 * @property export 是否显示导出按钮
 * @property onAdd 添加事件
 * @property onDelete 删除事件
 * @property onImport 导入事件
 * @property onExport 导出事件
 * @property selectedRows 选中项数量
 */
export interface ToolbarProps {
  add?: boolean;
  delete?: boolean;
  import?: boolean;
  export?: boolean;
  onAdd?: () => void;
  onDelete?: () => void;
  onImport?: () => void;
  onExport?: () => void;
  selectedRows?: number;
}
