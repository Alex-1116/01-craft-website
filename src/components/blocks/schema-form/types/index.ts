import type { DeepKeys } from '@tanstack/react-form';
import type { ComponentType, ComponentProps } from '../componentMap';
import { z } from 'zod';

export type SchemaFormValues = Record<string, unknown>;
export type SchemaFormFieldName = DeepKeys<SchemaFormValues>;

/**
 * 通过可辨识联合（Discriminated Union）实现强类型推导
 * 当 component 确定时，componentProps 会自动收窄为该组件对应的 props 类型
 * @template T - 渲染组件类型，默认为 ComponentType
 * @property name 字段名，作为表单状态的 key
 * @property label 字段标题/标签
 * @property description 描述或提示信息
 * @property component 渲染组件名称
 * @property componentProps 透传给具体组件的属性
 * @property validator 校验规则，直接使用 Zod 实例
 * @property defaultValue 显式声明的默认值（优先级高于组件推断）
 * @property itemClass 布局控制类名，如 'col-span-full' 或 'sm:col-span-2'
 */
export type SchemaField<T extends ComponentType = ComponentType> = T extends ComponentType
  ? {
      name: string;
      label?: string;
      description?: React.ReactNode;
      component: T;
      componentProps?: Omit<ComponentProps[T], 'value' | 'onChange' | 'onBlur'>;
      validator?: z.ZodTypeAny;
      defaultValue?: unknown;
      itemClass?: string;
    }
  : never;

/**
 * @description 表单组件的选项类型
 * @property layout 整体布局方向
 * @property wrapperClass 表单容器包裹类名，如 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
 * @property handleSubmit 提交时的回调函数，接收校验后的对象数据
 * @property schema 支持数组或工厂函数两种写法：schema: [] 或 schema: () => []
 * @property showDefaultActions 是否显示内置的提交/重置按钮（默认不显示/false）
 * @property initialValues 表单初始值，传递给底层的 defaultValues
 */
export type UseSchemaFormOptions = {
  layout?: 'horizontal' | 'vertical';
  wrapperClass?: string;
  handleSubmit?: (values: SchemaFormValues) => void | Promise<void>;
  schema: SchemaField[] | (() => SchemaField[]);
  showDefaultActions?: boolean;
  initialValues?: SchemaFormValues;
};

export type FormInstance = {
  getValues: () => SchemaFormValues;
  setValue: (name: string, value: unknown) => void;
  reset: (values?: SchemaFormValues) => void;
  submit: () => void;
};

export type FormComponentProps = {
  children?: React.ReactNode | ((context: { isSubmitting: boolean; canSubmit: boolean }) => React.ReactNode);
};

