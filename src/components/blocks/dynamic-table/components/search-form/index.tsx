'use client';

import { useMemo, useState } from 'react';
import { useForm } from '@tanstack/react-form';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { componentMap } from '@/components/blocks/schema-form/componentMap';
import {
  ChevronDownIcon,
  ChevronUpIcon,
  Loader,
  SearchIcon
} from 'lucide-react';
import { cn } from '@/libs/utils';
import type { SearchFormProps } from '../../types';

export default function SearchForm<TData = unknown>({
  config,
  columns,
  onSearch,
  loading = false,
  size = 'default'
}: SearchFormProps<TData>) {
  const [expanded, setExpanded] = useState(false);

  // 1. 提取配置
  const searchConfig = useMemo(() => {
    if (config) return config;
    if (!columns || !Array.isArray(columns)) return {};

    const generatedConfig: Record<string, any> = {};
    columns.forEach((col) => {
      if (col.formItemProps) {
        generatedConfig[col.key as string] = col.formItemProps;
      }
    });
    return generatedConfig;
  }, [config, columns]);

  // 2. 初始化 Form
  const defaultValues = useMemo(() => {
    return Object.entries(searchConfig).reduce((acc, [key, item]) => {
      acc[key] = item.defaultValue ?? '';
      return acc;
    }, {} as Record<string, any>);
  }, [searchConfig]);

  const form = useForm({
    defaultValues,
    onSubmit: async ({ value }) => {
      const validValues = Object.entries(value).reduce((acc, [k, v]) => {
        if (v !== '' && v !== null && v !== undefined) {
          acc[k] = v;
        }
        return acc;
      }, {} as Record<string, any>);
      onSearch(validValues);
    }
  });

  const handleReset = () => {
    form.reset();
    onSearch({});
  };

  const formItems = Object.entries(searchConfig);
  if (formItems.length === 0) return null;

  const totalFields = formItems.length;
  const visibleFields = formItems.filter(
    ([_key, field], index) => expanded || field.alwaysShow || index < 4
  );

  return (
    <div className="rounded-md border bg-card p-4">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          e.stopPropagation();
          void form.handleSubmit();
        }}
        className="space-y-4"
      >
        <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 items-center">
          {visibleFields.map(([key, field]) => {
            const fieldType = (field.type ?? 'input') as keyof typeof componentMap;
            const RenderComponent = componentMap[fieldType] ?? componentMap.input;
            const fieldProps = { ...field };
            delete fieldProps.alwaysShow;
            delete fieldProps.defaultValue;

            const isWideField = field.type === 'dateRange' || field.type === 'dateTimeRange';

            return (
              <div
                key={key}
                className={cn(
                  'flex w-full flex-row items-center gap-2',
                  isWideField ? 'sm:col-span-2' : ''
                )}
              >
                <Label
                  htmlFor={key}
                  className="shrink-0 whitespace-nowrap font-normal"
                >
                  {field.label}
                </Label>
                <div className="flex-1 w-full">
                  <form.Field name={key as any}>
                    {(formField) => (
                      <RenderComponent
                        {...fieldProps}
                        id={key}
                        size={size}
                        placeholder={field.placeholder || `请输入${field.label}`}
                        value={formField.state.value}
                        onChange={formField.handleChange}
                        onBlur={formField.handleBlur}
                      />
                    )}
                  </form.Field>
                </div>
              </div>
            );
          })}

          {/* 操作按钮组 */}
          <div 
            className="flex items-center gap-2 justify-end sm:col-span-full md:col-span-1 lg:col-span-auto ml-auto" 
            style={{ gridColumnEnd: '-1' }}
          >
            <Button
              type="button"
              variant="outline"
              size={size}
              onClick={handleReset}
              disabled={loading}
            >
              重置
            </Button>
            
            <form.Subscribe
              selector={(state) => [state.canSubmit, state.isSubmitting]}
            >
              {([canSubmit, isSubmitting]) => (
                <Button type="submit" size={size} disabled={!canSubmit || isSubmitting || loading}>
                  {loading || isSubmitting ? (
                    <Loader className="mr-1 h-4 w-4 animate-spin" />
                  ) : (
                    <SearchIcon className="mr-1 h-4 w-4" />
                  )}
                  搜索
                </Button>
              )}
            </form.Subscribe>

            {totalFields > 4 && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setExpanded(!expanded)}
                className="text-muted-foreground hover:text-foreground"
              >
                {expanded ? (
                  <ChevronUpIcon className="h-4 w-4" />
                ) : (
                  <ChevronDownIcon className="h-4 w-4" />
                )}
              </Button>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}
