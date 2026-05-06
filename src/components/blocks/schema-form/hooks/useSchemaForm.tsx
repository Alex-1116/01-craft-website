'use client';

import React, { useMemo } from 'react';
import { useForm } from '@tanstack/react-form';
import { Button } from '@/components/ui/button';
import {
  Field,
  FieldLabel,
  FieldError,
  FieldContent,
  FieldDescription
} from '@/components/ui/field';
import { componentMap, type ComponentType } from '../componentMap';
import {
  UseSchemaFormOptions,
  FormInstance,
  FormComponentProps,
  type SchemaFormValues,
  type SchemaField
} from '../types';
import { cn } from '@/libs/utils';
import { toast } from 'sonner';

type DynamicFieldRendererProps = {
  value: unknown;
  onChange: (value: unknown) => void;
  onBlur: () => void;
} & Record<string, unknown>;

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

function renderFieldComponent(componentType: ComponentType, props: DynamicFieldRendererProps) {
  const Component = componentMap[componentType] as React.ComponentType<DynamicFieldRendererProps>;
  return React.createElement(Component, props);
}

function useSchemaForm(options: UseSchemaFormOptions): [React.FC<FormComponentProps>, FormInstance] {
  const {
    layout = 'vertical',
    wrapperClass = 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
    handleSubmit,
    schema,
    showDefaultActions = false,
    initialValues
  } = options;

  // 统一解析 schema，避免在渲染和默认值阶段多次调用工厂函数
  const resolvedSchema = useMemo(
    () => (Array.isArray(schema) ? schema : schema()),
    [schema]
  );

  // 根据组件类型生成更合理的默认值
  const generatorDefaultValue = (cmp: ComponentType) => {
    switch (cmp) {
      case 'checkbox':
      case 'switch':
        return false;
      case 'checkboxGroup':
        return [];
      case 'slider':
        return [0];
      case 'date':
      case 'dateRange':
      case 'select':
      case 'radioGroup':
      case 'apiSelect':
      case 'apiTreeSelect':
        return undefined;
      default:
        return '';
    }
  };

  const defaultValues = useMemo(() => {
    const vals: SchemaFormValues = {};
    resolvedSchema.forEach((s) => {
      // 优先级: initialValues > schema.defaultValue > generatorDefaultValue
      if (initialValues && Object.prototype.hasOwnProperty.call(initialValues, s.name)) {
        vals[s.name] = initialValues[s.name];
      } else if (Object.prototype.hasOwnProperty.call(s, 'defaultValue')) {
        vals[s.name] = s.defaultValue;
      } else {
        vals[s.name] = generatorDefaultValue(s.component);
      }
    });
    return vals;
  }, [resolvedSchema, initialValues]);

  const form = useForm({
    defaultValues,
    onSubmit: async ({ value }) => {
      try {
        await handleSubmit?.(value);
      } catch (e) {
        toast.error(getErrorMessage(e, '提交失败'));
      }
    }
  });

  const FormComponent: React.FC<{ children?: React.ReactNode | ((context: { isSubmitting: boolean; canSubmit: boolean }) => React.ReactNode) }> = ({ children }) => {
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          e.stopPropagation();
          form.handleSubmit();
        }}
        className="w-full space-y-6"
      >
        <div className={cn('grid gap-4', wrapperClass)}>
          {resolvedSchema.map((item) => {
            const componentType = item.component;
            if (!componentType) return null;

            const mergedProps = {
              ...(item.componentProps || {})
            };

            return (
              <form.Field
                key={item.name}
                name={item.name}
                validators={{
                  onChange: ({ value }) => {
                    if (item.validator) {
                      const res = item.validator.safeParse(value);
                      if (!res.success) {
                        return res.error.issues[0]?.message;
                      }
                    }
                    return undefined;
                  }
                }}
              >
                {(field) => (
                  <Field
                    data-invalid={field.state.meta.errors.length > 0}
                    className={cn(
                      item.itemClass,
                      layout === 'horizontal'
                        ? 'flex flex-row items-center gap-2'
                        : 'flex flex-col gap-2'
                    )}
                  >
                    {item.label && (
                      <FieldLabel className={cn(layout === 'horizontal' ? 'shrink-0 text-sm font-medium' : '')}>
                        {item.validator && !item.validator.isOptional() && (
                          <span className="text-destructive mr-1">*</span>
                        )}
                        {item.label}
                      </FieldLabel>
                    )}
                    <FieldContent className={cn(layout === 'horizontal' ? 'flex-1' : '')}>
                      {renderFieldComponent(componentType, {
                        value: field.state.value,
                        onChange: field.handleChange,
                        onBlur: field.handleBlur,
                        ...mergedProps
                      })}
                    </FieldContent>
                    {item.description && (
                      <FieldDescription>{item.description}</FieldDescription>
                    )}
                    <FieldError errors={field.state.meta.errors.map((e) => ({ message: e?.toString() }))} />
                  </Field>
                )}
              </form.Field>
            );
          })}
        </div>
        {typeof children === 'function' ? (
          <form.Subscribe selector={(state) => ({ isSubmitting: state.isSubmitting, canSubmit: state.canSubmit })}>
            {(context) => children(context)}
          </form.Subscribe>
        ) : (
          children
        )}
        {showDefaultActions && (
          <div className="flex gap-2">
            <form.Subscribe
              selector={(state) => [state.canSubmit, state.isSubmitting]}
            >
              {([canSubmit, isSubmitting]) => (
                <>
                  <Button type="submit" disabled={!canSubmit || isSubmitting} className="cursor-pointer">
                    {isSubmitting ? '提交中...' : '提交'}
                  </Button>
                  <Button type="button" variant="outline" className="cursor-pointer" onClick={() => form.reset()}>
                    重置
                  </Button>
                </>
              )}
            </form.Subscribe>
          </div>
        )}
      </form>
    );
  };

  const instance: FormInstance = {
    getValues: () => form.state.values,
    setValue: (name, value) => form.setFieldValue(name, value),
    reset: () => form.reset(),
    submit: () => form.handleSubmit()
  };

  return [FormComponent, instance] as const;
}

export { useSchemaForm };
