'use client';

import { useMemo, forwardRef, useImperativeHandle, type CSSProperties } from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import EmptyBlock from '@/components/basics/empty';
import { Loader, MinusIcon } from 'lucide-react';
import { cn } from '@/libs/utils';
import { Pagination, SearchForm, TableSettings, Toolbar } from './components';
import { useColumns, useTableMethods, useTableState } from './hooks';
import { TableProvider } from './hooks/useTableContext';
import type { DynamicTableProps, TableRef } from './types';
import { ColumnKeyFlag } from './types/enums';
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  ColumnDef,
} from '@tanstack/react-table';

/**
 * 默认固定列宽度
 */
const DEFAULT_PINNED_COLUMN_WIDTH = 170;

/**
 * 获取列ID
 */
const getColumnId = <TData,>(column: ColumnDef<TData>) => {
  if ('id' in column && column.id) {
    return String(column.id);
  }

  if ('accessorKey' in column && column.accessorKey) {
    return String(column.accessorKey);
  }

  return '';
};

const DynamicTableRender = <TData extends unknown = unknown>(
  { ...props }: DynamicTableProps<TData>,
  ref: React.Ref<TableRef<TData>>
) => {
  const tableState = useTableState<TData>(props);
  const {
    props: resolvedProps,
    tableData,
    isFullscreen,
    rowSelection,
    columnVisibility,
    paginationEnabled,
    pagination,
    setRowSelection,
    loading
  } = tableState;

  const tableMethods = useTableMethods<TData>({ tableState });
  const { handleSubmit, handleCurrentChange, handlePageSizeChange } = tableMethods;

  const { columns, visibleColumns } = useColumns<TData>({
    props: resolvedProps,
    tableState,
    tableMethods
  });

  const settingColumns = useMemo(() => {
    return columns.filter((column) => {
      if (column.key === ColumnKeyFlag.INDEX) {
        return false;
      }

      if (column.key === ColumnKeyFlag.ACTION) {
        return false;
      }

      if (typeof column.actions === 'function') {
        return false;
      }

      return true;
    });
  }, [columns]);

  const {
    toolbar,
    settings,
    searchConfig,
    onAdd,
    onDelete,
    onImport,
    onExport,
    selectable,
    rowKey
  } = resolvedProps;

  const reactTableColumns = useMemo<ColumnDef<TData>[]>(() => {
    const cols = visibleColumns.map((col) => {
      return {
        id: col.key as string,
        accessorKey: col.key as string,
        header: col.title,
        meta: {
          width: col.width,
          fixed: col.fixed,
        },
        cell: (info) => {
          const value = info.getValue();
          const record = info.row.original;
          const index = info.row.index;
          if (col.render) {
            return col.render(value, record, index);
          }
          return value as React.ReactNode;
        }
      } as ColumnDef<TData>;
    });

    if (selectable) {
      cols.unshift({
        id: 'selection',
        header: ({ table }) => {
          const isSomeRowsSelected = table.getIsSomeRowsSelected();
          const isAllRowsSelected = table.getIsAllRowsSelected();
          const isIndeterminate = isSomeRowsSelected && !isAllRowsSelected;
          
          return (
            <div className="flex items-center justify-center">
              <div className="relative">
                <Checkbox
                  checked={isAllRowsSelected}
                  onCheckedChange={(value) => table.toggleAllRowsSelected(!!value)}
                  data-state={isIndeterminate ? "indeterminate" : isAllRowsSelected ? "checked" : "unchecked"}
                  className={cn({
                    "bg-primary border-primary text-primary-foreground": isIndeterminate
                  })}
                />
                {isIndeterminate && (
                  <span className="absolute inset-0 flex items-center justify-center text-primary-foreground pointer-events-none">
                    <MinusIcon className="h-3 w-3 text-primary" />
                  </span>
                )}
              </div>
            </div>
          )
        },
        cell: ({ row }) => (
          <div className="flex items-center justify-center">
            <Checkbox
              checked={row.getIsSelected()}
              disabled={!row.getCanSelect()}
              onCheckedChange={(value) => row.toggleSelected(!!value)}
            />
          </div>
        ),
        meta: {
          width: 32
        }
      } as ColumnDef<TData>);
    }
    return cols;
  }, [selectable, visibleColumns]);

  /**
   * 列固定
   */
  const columnPinning = useMemo(() => {
    const left: string[] = [];
    const right: string[] = [];

    reactTableColumns.forEach((col) => {
      const fixed = (col.meta as { fixed?: 'left' | 'right' } | undefined)?.fixed;
      const columnId = getColumnId(col);

      if (!columnId) {
        return;
      }

      if (fixed === 'left') {
        left.push(columnId);
      }

      if (fixed === 'right') {
        right.push(columnId);
      }
    });

    return { left, right };
  }, [reactTableColumns]);

  /**
   * 固定列偏移量
   */
  const pinnedColumnOffsets = useMemo(() => {
    const columnWidthMap = reactTableColumns.reduce<Record<string, number>>((acc, col) => {
      const columnId = getColumnId(col);

      if (!columnId) {
        return acc;
      }

      acc[columnId] =
        (col.meta as { width?: number } | undefined)?.width ??
        (columnId === 'selection' ? 32 : DEFAULT_PINNED_COLUMN_WIDTH);

      return acc;
    }, {});

    const leftOffsets: Record<string, number> = {};
    const rightOffsets: Record<string, number> = {};
    let leftOffset = 0;
    let rightOffset = 0;

    columnPinning.left.forEach((columnId) => {
      leftOffsets[columnId] = leftOffset;
      leftOffset += columnWidthMap[columnId] ?? DEFAULT_PINNED_COLUMN_WIDTH;
    });

    [...columnPinning.right].reverse().forEach((columnId) => {
      rightOffsets[columnId] = rightOffset;
      rightOffset += columnWidthMap[columnId] ?? DEFAULT_PINNED_COLUMN_WIDTH;
    });

    return { leftOffsets, rightOffsets };
  }, [columnPinning, reactTableColumns]);

  const lastLeftPinnedColumnId = columnPinning.left[columnPinning.left.length - 1];
  const firstRightPinnedColumnId = columnPinning.right[0];

  const getPinnedStyles = (
    columnId: string,
    meta?: { width?: number; fixed?: 'left' | 'right' }
  ): CSSProperties | undefined => {
    const width = meta?.width;
    const fixed = meta?.fixed;
    const style: CSSProperties = {};

    if (width) {
      style.width = `${width}px`;
      style.minWidth = `${width}px`;
      style.maxWidth = `${width}px`;
    }

    if (fixed === 'left') {
      style.position = 'sticky';
      style.left = pinnedColumnOffsets.leftOffsets[columnId] ?? 0;
    }

    if (fixed === 'right') {
      style.position = 'sticky';
      style.right = pinnedColumnOffsets.rightOffsets[columnId] ?? 0;
    }

    return Object.keys(style).length ? style : undefined;
  };

  const table = useReactTable({
    data: tableData,
    columns: reactTableColumns,
    state: {
      rowSelection,
      columnVisibility,
    },
    enableRowSelection: selectable,
    onRowSelectionChange: setRowSelection,
    getRowId: (originalRow, index) => {
      if (typeof rowKey === 'function') {
        return rowKey(originalRow, index);
      }

      if (rowKey) {
        return String(originalRow[rowKey]);
      }

      return String(index);
    },
    getCoreRowModel: getCoreRowModel(),
  });

  const selectedRowsData = table.getSelectedRowModel().rows.map((row) => row.original);

  useImperativeHandle(ref, () => ({
    setProps: tableMethods.setProps,
    reload: async (resetPageIndex?: boolean) => {
      await tableMethods.reload(resetPageIndex);
    }
  }));

  const paginationProps = paginationEnabled
    ? {
        ...pagination,
        selectedCount: selectedRowsData.length
      }
    : null;

  return (
    <TableProvider value={{ tableState, tableMethods }}>
      <div
        className={cn(
          'w-full space-y-4 transition-all duration-300',
          isFullscreen ? 'bg-background fixed inset-0 z-50 overflow-x-auto p-6' : 'grid p-4'
        )}
      >
        <SearchForm
          config={searchConfig}
          columns={columns}
          loading={loading}
          size="default"
          onSearch={handleSubmit}
        />
        <div className="flex items-center justify-end">
          {toolbar && (
            <Toolbar
              {...toolbar}
              onAdd={onAdd}
              onDelete={() => {
                onDelete?.(selectedRowsData);
                table.toggleAllRowsSelected(false);
              }}
              onImport={onImport}
              onExport={onExport}
              selectedRows={selectedRowsData.length}
            />
          )}
          <TableSettings
            {...settings}
            columns={settingColumns}
          />
        </div>
        <div className="overflow-x-auto rounded-md border">
          <Table>
            <TableHeader className="bg-muted sticky">
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => {
                    const meta = header.column.columnDef.meta;
                    return (
                      <TableHead
                        key={header.id}
                        style={getPinnedStyles(header.column.id, meta)}
                        className={cn(
                          'bg-muted',
                          header.id === 'selection' ? 'w-[32px] [&:has([role=checkbox])]:pr-2' : '',
                          {
                            'z-20': !!meta?.fixed,
                            'shadow-[2px_0_6px_-4px_rgba(15,23,42,0.2)]': header.column.id === lastLeftPinnedColumnId,
                            'shadow-[-2px_0_6px_-4px_rgba(15,23,42,0.2)]': header.column.id === firstRightPinnedColumnId,
                          }
                        )}
                      >
                        {header.isPlaceholder
                          ? null
                          : flexRender(
                              header.column.columnDef.header,
                              header.getContext()
                            )}
                      </TableHead>
                    );
                  })}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={reactTableColumns.length}>
                    <div className="flex h-[30vh] w-full flex-col items-center justify-center gap-4">
                      <Loader className="size-8 animate-spin text-muted-foreground" />
                      <p className="text-muted-foreground">加载中...</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : table.getRowModel().rows.length ? (
                table.getRowModel().rows.map((row) => (
                  <TableRow
                    key={row.id}
                    data-state={row.getIsSelected() ? 'selected' : undefined}
                    className="group hover:bg-muted data-[state=selected]:bg-muted"
                  >
                    {row.getVisibleCells().map((cell) => {
                      const meta = cell.column.columnDef.meta;
                      return (
                        <TableCell
                          key={cell.id}
                          style={getPinnedStyles(cell.column.id, meta)}
                          className={cn(
                            'bg-card group-hover:bg-muted group-data-[state=selected]:bg-muted',
                            cell.column.id === 'selection' ? 'w-[32px] [&:has([role=checkbox])]:pr-2' : '',
                            {
                              'z-10': !!meta?.fixed,
                              'shadow-[2px_0_6px_-4px_rgba(15,23,42,0.16)]': cell.column.id === lastLeftPinnedColumnId,
                              'shadow-[-2px_0_6px_-4px_rgba(15,23,42,0.16)]': cell.column.id === firstRightPinnedColumnId,
                            }
                          )}
                        >
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </TableCell>
                      );
                    })}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={reactTableColumns.length}>
                    <EmptyBlock message="空空如也" />
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
        {paginationProps && (
          <Pagination
            {...paginationProps}
            onCurrentChange={handleCurrentChange}
            onPageSizeChange={handlePageSizeChange}
          />
        )}
      </div>
    </TableProvider>
  );
};

export const DynamicTable = forwardRef(DynamicTableRender) as <TData extends unknown = unknown>(
  props: DynamicTableProps<TData> & { ref?: React.Ref<TableRef<TData>> }
) => ReturnType<typeof DynamicTableRender>;

export default DynamicTable;
