import { createElement, type ComponentType, useMemo } from 'react';
import { TableAction } from '../components';
import type { DynamicTableProps, TableColumn } from '../types';
import type { TableActionProps } from '../types/table-action';
import { ColumnKeyFlag } from '../types/enums';
import type { TableMethods } from './useTableMethods';
import type { TableState } from './useTableState';

export type UseColumnsType<TData = unknown> = ReturnType<typeof useColumns<TData>>;

export type UseColumnsPayload<TData = unknown> = {
  props: DynamicTableProps<TData>;
  tableState: TableState<TData>;
  tableMethods: TableMethods<TData>;
};

export const useColumns = <TData = unknown>(payload: UseColumnsPayload<TData>) => {
  const { props, tableState, tableMethods } = payload;
  const { columns } = tableState;
  const {
    showIndex = false,
    indexColumnProps = {},
    actionColumnProps = {}
  } = props;

  const processedColumns = useMemo(() => {
    let resultColumns = [...(columns || [])] as TableColumn<TData>[];

    if (showIndex) {
      resultColumns.unshift({
        key: ColumnKeyFlag.INDEX,
        title: '#',
        width: 60,
        fixed: 'left',
        render: (_, __, index) => index + 1,
        ...indexColumnProps
      } as TableColumn<TData>);
    }

    resultColumns = resultColumns.map((item) => {
      const isActionColumn = item.key === ColumnKeyFlag.ACTION || !!item.actions;
      if (isActionColumn) {
        const nextColumn = {
          ...item,
          ...actionColumnProps
        } as TableColumn<TData>;
        const actions = nextColumn.actions;

        if (!actions) {
          return nextColumn;
        }

        const TableActionComponent = TableAction as ComponentType<TableActionProps<TData>>;

        return {
          ...nextColumn,
          render: (_, record, index) => {
            const options = {
              record,
              rowIndex: index,
              column: nextColumn
            };

            return createElement(TableActionComponent, {
              actions: actions(options, tableMethods),
              columnParams: options
            });
          }
        } as TableColumn<TData>;
      }
      return item;
    });

    return resultColumns;
  }, [actionColumnProps, columns, indexColumnProps, showIndex, tableMethods]);

  return {
    columns: processedColumns,
    visibleColumns: processedColumns
  };
};
