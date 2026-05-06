'use client';

import React, { useEffect } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import Icon from '@/components/basics/icon';
import { Loader } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useSchemaForm } from './hooks/useSchemaForm';
import { SchemaField, SchemaFormValues } from './types';

export type FormSubmit = {
  handler: (values: SchemaFormValues, passby?: unknown) => Promise<{ status?: string; message?: string; redirect_url?: string } | void | null>;
  button?: {
    title: string;
    variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link";
    icon?: string;
  };
};

export default function SchemaForm({
  schema = [],
  initialValues,
  passby,
  submit,
  loading,
  layout = 'vertical',
  wrapperClass = 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
}: {
  schema?: SchemaField[];
  initialValues?: Record<string, unknown>;
  passby?: unknown;
  submit?: FormSubmit;
  loading?: boolean;
  layout?: 'horizontal' | 'vertical';
  wrapperClass?: string;
}) {
  const router = useRouter();

  const [FormComponent, formInstance] = useSchemaForm({
    layout,
    wrapperClass,
    schema,
    showDefaultActions: false,
    handleSubmit: async (values) => {
      if (!submit?.handler) return;

      try {
        const res = await submit.handler(values, passby);

        if (!res) {
          throw new Error('No response received from server');
        }

        // 统一处理成功/失败消息
        if (res.message) {
          if (res.status === 'success') {
            toast.success(res.message);
          } else {
            toast.error(res.message);
          }
        }

        if (typeof res.redirect_url === 'string' && res.redirect_url) {
          router.push(res.redirect_url);
        }
      } catch (err) {
        console.log('submit form error', err);
        const fallback = 'submit form failed';
        toast.error(err instanceof Error ? err.message : fallback);
      }
    }
  });

  // 当 initialValues 变化时，重新设置表单值
  useEffect(() => {
    if (initialValues) {
      formInstance.reset(initialValues);
    }
  }, [initialValues, formInstance]);

  // 对外暴露 formInstance，使得上层可以通过 ref 调用 reset、submit 等方法
  // ... (如果后续有需要的话)

  return (
    <div className="w-full">
      <FormComponent>
        {({ isSubmitting, canSubmit }) => (
          <div className="mt-6 flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => formInstance.reset(initialValues)}
              className="cursor-pointer"
            >
              重置
            </Button>
            <Button
              type="submit"
              disabled={!canSubmit || isSubmitting || loading}
              className="cursor-pointer"
              {...(submit?.button?.variant ? { variant: submit.button.variant } : {})}
            >
              {isSubmitting || loading ? (
                <>
                  <Loader className="mr-2 h-4 w-4 animate-spin" />
                  提交中...
                </>
              ) : (
                <>
                  {submit?.button?.icon && <Icon name={submit.button.icon} className="mr-2 h-4 w-4" />}
                  {submit?.button?.title || '提交'}
                </>
              )}
            </Button>
          </div>
        )}
      </FormComponent>
    </div>
  );
}
