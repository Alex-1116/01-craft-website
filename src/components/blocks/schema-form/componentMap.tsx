'use client';

import React from 'react';
import { format } from 'date-fns';
import { omit } from 'lodash-es';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { RichTextEditor } from '@/components/ui/rich-text-editor';
import { CalendarIcon } from 'lucide-react';
import { cn } from '@/libs/utils';

export interface FieldNames {
  label?: string;  // 显示文本的字段名
  value?: string;  // 值的字段名
  options?: string;  // 子选项的字段名
}

/**
 * BaseFieldProps 泛型接口
 * 规范化受控表单组件的核心入参结构
 * 
 * @template T - 组件内部持有的 value 值类型，默认为 unknown
 */
export interface BaseFieldProps<T = unknown> {
  value?: T;
  onChange?: (value: T) => void;
  onBlur?: () => void;
  id?: string;
  className?: string;
  size?: 'sm' | 'default';
  placeholder?: string;
}

/**
 * SelectOption - 选项列表的通用数据结构
 * 用于 Select, RadioGroup, CheckboxGroup 等支持多选/单选的组件
 */
export interface SelectOption {
  label?: string;
  value?: string | number;
  options?: SelectOption[]; // 支持嵌套分组选项 (如 SelectGroup)
  [key: string]: unknown;
}

type OptionValue = string | number;
type OptionLike = SelectOption | OptionValue;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function getOptionValue(option: OptionLike, names: FieldNames): string {
  if (isRecord(option)) {
    const rawValue = names.value ? option[names.value] : option.value;
    return String(rawValue ?? '');
  }
  return String(option);
}

function getOptionLabel(option: OptionLike, names: FieldNames): string {
  if (isRecord(option)) {
    const rawLabel = names.label ? option[names.label] : option.label;
    return String(rawLabel ?? '');
  }
  return String(option);
}

function getSubOptions(option: OptionLike, names: FieldNames): SelectOption[] | undefined {
  if (!isRecord(option)) {
    return undefined;
  }

  const subOptions = names.options ? option[names.options] : option.options;
  return Array.isArray(subOptions) ? (subOptions as SelectOption[]) : undefined;
}

function isValidDate(value: unknown): value is Date {
  return value instanceof Date && !Number.isNaN(value.getTime());
}

function getDateRangeValue(value: unknown): { start?: Date; end?: Date } {
  if (!isRecord(value)) {
    return {};
  }

  const start = isValidDate(value.start) ? value.start : undefined;
  const end = isValidDate(value.end) ? value.end : undefined;

  return { start, end };
}

/**
 * 针对不同组件抽象出的强类型 Props 别名
 * 它们都继承自 BaseFieldProps，但具有更明确的值类型和特有属性
 */
export type TextFieldProps = BaseFieldProps<string> & { type?: string; [key: string]: unknown };
export type SelectFieldProps = BaseFieldProps<string> & { options?: SelectOption[]; fieldNames?: FieldNames; [key: string]: unknown };
export type BooleanFieldProps = BaseFieldProps<boolean> & { [key: string]: unknown };
export type NumberArrayFieldProps = BaseFieldProps<number[]> & { [key: string]: unknown };
export type RadioGroupFieldProps = BaseFieldProps<string | number> & { options?: SelectOption[]; isButton?: boolean; [key: string]: unknown };
export type CheckboxGroupFieldProps = BaseFieldProps<(string | number)[]> & { options?: SelectOption[]; [key: string]: unknown };
export type DateFieldProps = BaseFieldProps<Date> & { [key: string]: unknown };
export type DateRangeFieldProps = BaseFieldProps<{ start?: Date; end?: Date }> & { [key: string]: unknown };

export interface ApiSelectProps extends BaseFieldProps<string | number> {
  api?: () => Promise<SelectOption[]>; // 异步获取下拉数据源的接口方法
  afterFetch?: (data: SelectOption[]) => SelectOption[]; // 数据请求成功后的格式化钩子
  options?: SelectOption[]; // 回退用的静态选项
}

/**
 * ApiSelect 组件
 * 基于普通 Select 封装的异步请求版本
 * 内部负责在挂载时调用 api 接口获取数据并存为自身 state
 */
const ApiSelect = ({ value, onChange, api, afterFetch, placeholder, size, ...props }: ApiSelectProps) => {
  const [opts, setOpts] = React.useState<SelectOption[]>(props.options || []);
  React.useEffect(() => {
    let mounted = true;
    async function fetchData() {
      try {
        if (typeof api === 'function') {
          const data = await api();
          const next = afterFetch ? afterFetch(data) : data;
          if (mounted) setOpts(next || []);
        }
      } catch {
        // ignore
      }
    }
    fetchData();
    return () => { mounted = false; };
  }, [api, afterFetch]);
  return componentMap.select({
    value: value ? String(value) : '',
    onChange: (nextValue) => onChange?.(nextValue),
    options: opts,
    placeholder,
    size,
    ...props
  });
};

export interface ApiTreeSelectProps extends BaseFieldProps<string | number> {
  api?: () => Promise<Record<string, unknown>[]>; // 异步获取树形数据源
  labelField?: string; // 指定数据对象中代表 Label 的键名，默认 'label'
  valueField?: string; // 指定数据对象中代表 Value 的键名，默认 'value'
  childrenField?: string; // 指定子级选项数组的键名，默认 'children'
  options?: SelectOption[];
}

/**
 * ApiTreeSelect 组件
 * 通过 api 接口获取任意嵌套结构的数据，并自动将其 Map 转换为符合 SelectOption 格式的树形层级数据
 */
const ApiTreeSelect = ({ value, onChange, api, labelField = 'label', valueField = 'value', childrenField = 'children', placeholder, size, ...props }: ApiTreeSelectProps) => {
  const [opts, setOpts] = React.useState<SelectOption[]>(props.options || []);
  React.useEffect(() => {
    let mounted = true;
    async function fetchData() {
      try {
        if (typeof api === 'function') {
          const data = await api();
          const mapTree = (nodes: Record<string, unknown>[]): SelectOption[] =>
            (nodes || []).map((n) => ({
              label: String(n?.[labelField] ?? n?.label ?? n),
              value: String(n?.[valueField] ?? n?.value ?? n),
              options: n?.[childrenField] ? mapTree(n[childrenField] as Record<string, unknown>[]) : undefined
            }));
          const next = mapTree(data || []);
          if (mounted) setOpts(next);
        }
      } catch {
        // ignore
      }
    }
    fetchData();
    return () => { mounted = false; };
  }, [api, labelField, valueField, childrenField]);
  return componentMap.select({
      value: value ? String(value) : '',
      onChange: (nextValue) => onChange?.(nextValue),
      options: opts,
      placeholder,
      size,
      ...props
    });
};

/**
 * componentMap 映射表
 * SchemaForm 的核心灵魂，负责将 Schema 配置字符串 (如 component: 'input') 映射到真实的 React UI 组件
 * 所有注册到此表的组件都必须满足受控组件规范 (接收 value 和 onChange)
 */
const componentMap = {
  input: ({ value, onChange, type, ...props }: TextFieldProps) => (
    <Input
      className={cn('', props.className)}
      value={value ?? ''}
      onChange={(e) => onChange?.(e.target.value)}
      type={type}
      {...omit(props, ['className'])}
    />
  ),
  text: ({ value, onChange, ...props }: TextFieldProps) => componentMap.input({ value, onChange, type: 'text', ...props }),
  password: ({ value, onChange, ...props }: TextFieldProps) => componentMap.input({ value, onChange, type: 'password', ...props }),
  select: ({ value, onChange, options, ...props }: SelectFieldProps) => {
    const names = props.fieldNames ?? {};

    const renderOptions = (items?: OptionLike[]) => {
      return items?.map((option) => {
        const optionValue = getOptionValue(option, names);
        const subOptions = getSubOptions(option, names);

        if (subOptions) {
          return (
            <SelectGroup key={optionValue}>
              <SelectLabel>{getOptionLabel(option, names)}</SelectLabel>
              {renderOptions(subOptions)}
            </SelectGroup>
          );
        }

        return (
          <SelectItem
            key={optionValue}
            value={optionValue}
          >
            {getOptionLabel(option, names)}
          </SelectItem>
        );
      });
    };

    return (
      <Select value={value ?? null} onValueChange={(v) => onChange?.(v || '')} {...omit(props, ['className', 'fieldNames'])}>
        <SelectTrigger id={props.id} size={props.size} className={cn("w-full", props.className)}>
          <SelectValue placeholder={props.placeholder || '请选择'} />
        </SelectTrigger>
        <SelectContent>
          {renderOptions(options)}
        </SelectContent>
      </Select>
    );
  },
  checkbox: ({ value, onChange, size, ...props }: BooleanFieldProps) => (
    <Checkbox checked={!!value} onCheckedChange={(c) => onChange?.(!!c)} {...props} />
  ),
  switch: ({ value, onChange, size, ...props }: BooleanFieldProps) => (
    <Switch checked={!!value} onCheckedChange={(c) => onChange?.(!!c)} {...props} />
  ),
  slider: ({ value, onChange, size, ...props }: NumberArrayFieldProps) => (
    <Slider value={value ?? [0]} onValueChange={(v) => onChange?.(Array.isArray(v) ? v : [v])} {...props} />
  ),
  textarea: ({ value, onChange, size, ...props }: TextFieldProps) => (
    <Textarea value={value ?? ''} onChange={(e) => onChange?.(e.target.value)} {...props} />
  ),
  radioGroup: ({ value, onChange, options = [], isButton = false, className, size, ...props }: RadioGroupFieldProps) => {
    // 简易 RadioGroup：Button 风格或原生单选
    if (isButton) {
      return (
        <div id={props.id} className={cn('flex flex-wrap gap-2', className)}>
          {options.map((opt) => {
            const val = getOptionValue(opt, {});
            const label = getOptionLabel(opt, {});
            const active = value === val;
            return (
              <button
                type="button"
                key={val}
                className={cn(
                  'inline-flex items-center justify-center rounded-md border px-3 py-1.5 text-sm transition-colors',
                  active ? 'bg-primary text-primary-foreground' : 'bg-background hover:bg-muted'
                )}
                onClick={() => onChange?.(val)}
              >
                {label}
              </button>
            );
          })}
        </div>
      );
    }
    return (
      <div id={props.id} className={cn('flex flex-col gap-2', className)}>
        {options.map((opt) => {
          const val = getOptionValue(opt, {});
          const label = getOptionLabel(opt, {});
          const checked = value === val;
          return (
            <label key={val} className="flex items-center gap-2">
              <input
                type="radio"
                checked={checked}
                onChange={() => onChange?.(val)}
                {...props}
              />
              <span>{label}</span>
            </label>
          );
        })}
      </div>
    );
  },
  checkboxGroup: ({ value = [], onChange, options = [], className, size, ...props }: CheckboxGroupFieldProps) => {
    const toggle = (val: string) => {
      const set = new Set(value);
      if (set.has(val)) set.delete(val); else set.add(val);
      onChange?.(Array.from(set));
    };
    return (
      <div id={props.id} className={cn('flex flex-wrap gap-2', className)}>
        {options.map((opt) => {
          const val = getOptionValue(opt, {});
          const label = getOptionLabel(opt, {});
          const checked = Array.isArray(value) && value.includes(val);
          return (
            <label key={val} className="flex items-center gap-2">
              <Checkbox checked={checked} onCheckedChange={() => toggle(val)} {...props} />
              <span>{label}</span>
            </label>
          );
        })}
      </div>
    );
  },
  date: ({ value, onChange, size, ...props }: DateFieldProps) => (
    <Popover>
      <PopoverTrigger render={
        <Button
          id={props.id}
          size={size}
          variant="outline"
          className={cn('w-full justify-start text-left font-normal', !value && 'text-muted-foreground')}
        >
          <CalendarIcon className="mr-2 h-4 w-4" />
          {isValidDate(value) ? format(value, 'yyyy-MM-dd') : <span>选择日期</span>}
        </Button>
      } />
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar mode="single" selected={isValidDate(value) ? value : undefined} onSelect={(v) => v && onChange?.(v)} initialFocus />
      </PopoverContent>
    </Popover>
  ),
  dateRange: ({ value, onChange, size, ...props }: DateRangeFieldProps) => {
    const rangeValue = getDateRangeValue(value);

    return (
      <div className="flex w-full items-center space-x-2">
      <Popover>
        <PopoverTrigger render={
          <Button
            id={props.id}
            variant="outline"
            size={size}
            className={cn('flex-1 justify-start text-left font-normal', !rangeValue.start && 'text-muted-foreground')}
          >
            <CalendarIcon className="mr-2 h-4 w-4" />
            {rangeValue.start ? format(rangeValue.start, 'yyyy-MM-dd') : <span>开始日期</span>}
          </Button>
        } />
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            selected={rangeValue.start}
            onSelect={date => date && onChange?.({ ...rangeValue, start: date })}
            initialFocus
          />
        </PopoverContent>
      </Popover>
      <span>~</span>
      <Popover>
        <PopoverTrigger render={
          <Button
            variant="outline"
            size={size}
            className={cn('flex-1 justify-start text-left font-normal', !rangeValue.end && 'text-muted-foreground')}
          >
            <CalendarIcon className="mr-2 h-4 w-4" />
            {rangeValue.end ? format(rangeValue.end, 'yyyy-MM-dd') : <span>结束日期</span>}
          </Button>
        } />
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            selected={rangeValue.end}
            onSelect={date => date && onChange?.({ ...rangeValue, end: date })}
            initialFocus
          />
        </PopoverContent>
      </Popover>
      </div>
    );
  },
  editor: ({ value, onChange, size, ...props }: TextFieldProps) => (
    <RichTextEditor value={value || ''} onChange={onChange || (() => {})} {...props} />
  ),
  richtext_editor: ({ value, onChange, size, ...props }: TextFieldProps) => componentMap.editor({ value, onChange, ...props }),
  markdown_editor: ({ value, onChange, size, ...props }: TextFieldProps) => (
    <RichTextEditor value={value || ''} onChange={onChange || (() => {})} {...props} />
  ),
  apiSelect: ApiSelect,
  apiTreeSelect: ApiTreeSelect
};

type ComponentMapType = typeof componentMap;

export type ComponentType = keyof ComponentMapType;

export type ComponentProps = {
  [K in ComponentType]: Parameters<ComponentMapType[K]>[0];
};

export { componentMap };
