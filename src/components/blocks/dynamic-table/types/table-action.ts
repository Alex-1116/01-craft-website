import { TableColumn } from './index';

export type ActionTooltipPlacement = 'top' | 'bottom' | 'left' | 'right';

/**
 * 更多操作的下拉菜单项
 * @property label 下拉菜单项文本
 * @property icon 下拉菜单项图标
 * @property disabled 是否禁用
 * @property onClick 点击事件
 */
export interface ActionDropdownItem {
  label: string;
  icon?: string;
  disabled?: boolean;
  onClick?: () => void;
}

/**
 * @description 表格行操作项配置
 * @property label 操作按钮文本
 * @property icon 操作按钮图标
 * @property disabled 是否禁用
 * @property auth 权限标识
 * @property click 点击事件
 * @property tooltip 提示框配置
 * @property popConfirm 确认框配置
 * @property dropdown 下拉菜单配置
 */
export interface ActionItem<TData = unknown> {
  label?: string;
  icon?: string;
  disabled?: boolean;
  auth?: string | { perm: string; effect: 'delete' | 'disable' };
  click?: (params: CustomRenderParams<TData>) => void | Promise<void>;
  tooltip?: string | { content: string; placement?: ActionTooltipPlacement };
  popConfirm?: {
    title: string;
    content?: string;
    onConfirm?: () => void;
    onCancel?: () => void;
  };
  dropdown?: {
    position?: string;
    doption: Array<{
      label: string;
      icon?: string;
      onClick?: () => void;
    }>;
  };
}

/**
 * 表格行渲染参数
 * @property record 行数据
 * @property rowIndex 行索引
 * @property column 行列配置
 */
export interface CustomRenderParams<TData = unknown> {
  record: TData;
  rowIndex: number;
  column: TableColumn<TData>;
}

/**
 * 表格行操作组件属性
 * @property actions 操作项配置
 * @property columnParams 行渲染参数
 * @property divider 是否显示分隔符
 * @property rowKey 行唯一标识
 */
export interface TableActionProps<TData = unknown> {
  actions: ActionItem<TData>[];
  columnParams: CustomRenderParams<TData>;
  divider?: boolean;
  rowKey?: string | number;
}
