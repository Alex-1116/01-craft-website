# SchemaForm 数据驱动表单

`schema-form` 是一套基于 `@tanstack/react-form` 和 Zod 的数据驱动表单封装，负责把字段配置解析成统一的受控组件，并接入项目内已有的 UI 组件体系。

当前模块提供两种使用方式：

- `SchemaForm`: 更适合快速生成整页表单，内置提交按钮和常见提交流程，基于 `useSchemaForm` 封装。
- `useSchemaForm`: 更适合弹窗、抽屉、复杂布局或需要把按钮区放到表单外部的场景。

## 设计目标

1. **统一内核**：底层完全统一，无论是 `SchemaForm` 还是 `useSchemaForm`，都使用相同的一套 `SchemaField` 配置。
2. **强类型约束**：基于 TS 可辨识联合（Discriminated Union）实现。当 `component` 为特定组件时，`componentProps` 会自动推导并限制为该组件支持的 Props，杜绝类型黑盒。
3. **Zod 校验**：全面拥抱 `Zod` 进行数据校验，直接在配置中传入 `zod` schema 即可实现强大的联动和正则校验。
4. **受控约束**：所有映射组件都遵循 `value` / `onChange` 的受控组件约定。
5. **安全的数据序列化**：提交直接返回纯粹的 `Record<string, unknown>` 对象，避免旧版中强行转换为 `FormData` 导致的日期/数组等复杂类型丢失或异常问题。

## 核心能力

- 支持文本、布尔、选择、日期、富文本、异步数据源等常见字段类型。
- 支持异步下拉与树形下拉：`apiSelect`、`apiTreeSelect`。
- 支持细粒度更新：基于 TanStack Form 的 Field 级能力，减少整表无关重渲染。

## 组件字典

渲染时会根据字段配置中的 `component` 从 `componentMap` 中找到对应组件。

- 文本输入：`input`、`text`、`password`、`textarea`
- 富文本：`editor`、`richtext_editor`、`markdown_editor`
- 选择与布尔：`select`、`radioGroup`、`checkbox`、`checkboxGroup`、`switch`、`slider`
- 日期：`date`、`dateRange`
- 异步数据源：`apiSelect`、`apiTreeSelect`

## 配置结构 (SchemaField)

```typescript
export type SchemaField<T extends ComponentType = ComponentType> = {
  name: string;                // 字段名
  label?: string;              // 标题
  description?: ReactNode;     // 提示描述信息
  component: T;                // 对应的组件类型，如 'input', 'select' 等
  componentProps?: Props;      // 类型安全的透传属性，会自动匹配 component 对应的属性
  validator?: z.ZodTypeAny;    // Zod 校验实例
  defaultValue?: unknown;      // 显式声明的默认值
  itemClass?: string;          // Tailwind 栅格或布局类名
};
```

## 使用示例

### 1. 页面级表单 (`SchemaForm`)

适合直接渲染一整块表单。

```tsx
import SchemaForm from '@/components/blocks/schema-form';
import { z } from 'zod';

export default function BasicProfileForm() {
  return (
    <SchemaForm
      schema={[
        {
          name: 'username',
          label: '用户名',
          component: 'input',
          componentProps: { placeholder: '请输入用户名' },
          validator: z.string().min(3, '用户名至少 3 个字符')
        },
        {
          name: 'role',
          label: '角色',
          component: 'select',
          componentProps: {
            options: [
              { label: '管理员', value: 'admin' },
              { label: '普通用户', value: 'user' }
            ]
          }
        }
      ]}
      initialValues={{ username: 'admin' }}
      submit={{
        handler: async (values) => {
          // values 是解析好的对象: { username: 'admin', role: 'admin' }
          console.log(values);

          return {
            status: 'success',
            message: '保存成功'
          };
        },
        button: { title: '提交保存', variant: 'default' }
      }}
    />
  );
}
```

### 2. 高度自定义表单 (`useSchemaForm`)

适合 `Dialog` / `Sheet` 等需要分离渲染表单与按钮区的场景。

```tsx
import { useSchemaForm } from '@/components/blocks/schema-form/hooks/useSchemaForm';
import { Button } from '@/components/ui/button';
import { z } from 'zod';

export default function AdvancedUserDialog() {
  const [FormComponent, formInstance] = useSchemaForm({
    layout: 'vertical',
    wrapperClass: 'grid-cols-1 md:grid-cols-2',
    schema: [
      {
        name: 'email',
        label: '邮箱地址',
        component: 'input',
        validator: z.string().email('请输入有效的邮箱'),
        itemClass: 'col-span-full'
      },
      {
        name: 'departmentId',
        label: '所属部门',
        component: 'apiTreeSelect',
        componentProps: {
          api: async () => fetch('/api/departments').then((res) => res.json()),
          labelField: 'name',
          valueField: 'id'
        }
      }
    ],
    handleSubmit: async (values) => {
      console.log('提交数据:', values);
    }
  });

  return (
    <div className="p-6">
      <h2 className="mb-4 text-lg font-bold">编辑用户信息</h2>
      <FormComponent />
      <div className="mt-6 flex justify-end gap-2">
        <Button variant="outline" onClick={() => formInstance.reset()}>
          重置内容
        </Button>
        <Button onClick={() => formInstance.submit()}>
          确认并保存
        </Button>
      </div>
    </div>
  );
}
```

## 何时选哪个

- 想快速搭一个完整表单（自带状态管理、Toast 和跳转）：用 `SchemaForm`
- 想把表单嵌到弹窗里、自定义布局、按钮区分离：用 `useSchemaForm`
