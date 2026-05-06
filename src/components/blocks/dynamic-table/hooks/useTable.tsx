import type { FC } from 'react';
import { useCallback, useRef } from 'react';
import DynamicTable from '..';
import type { DynamicTableProps, TableRef, TableInstance } from '../types';

export const useTable = <TData = unknown>(): [
  FC<DynamicTableProps<TData> & { ref?: React.Ref<TableRef<TData>> }>,
  TableInstance<TData>
] => {
  const tableRef = useRef<TableRef<TData>>(null);

  const getTableInstance = useCallback(() => {
    if (!tableRef.current) {
      console.warn('表格实例获取失败，请确保表格已渲染');
      return null;
    }
    return tableRef.current;
  }, []);

  const instance: TableInstance<TData> = {
    tableRef,
    getTableInstance,
    setProps: (props) => {
      const table = getTableInstance();
      if (table) {
        table.setProps(props);
      }
    },
    reload: async (resetPageIndex) => {
      const table = getTableInstance();
      if (table) {
        await table.reload(resetPageIndex);
      }
    }
  };

  /**
   * @description 数据表格组件实例
   * @description 使用 useCallback 来缓存 DynamicTableRender 组件，避免触发顶层直接渲染导致重复渲染
   * @param props 数据表格组件属性
   * @returns 数据表格组件实例
   */
  const DynamicTableRender = useCallback<
    FC<DynamicTableProps<TData> & { ref?: React.Ref<TableRef<TData>> }>
  >((props) => {
    if (!props.columns || !props.columns.length) {
      console.warn('DynamicTable requires columns prop');
      return null;
    }
    return <DynamicTable ref={tableRef} {...props} />;
  }, []);

  return [DynamicTableRender, instance] as const;
};
