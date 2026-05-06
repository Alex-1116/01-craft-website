import { createContext, useContext } from 'react';
import type { VisibilityState } from '@tanstack/react-table';
import type { TableMethods } from './useTableMethods';

type TableContextType = {
  tableState: {
    isFullscreen: boolean;
    columnVisibility: VisibilityState;
  };
  tableMethods: Pick<
    TableMethods<unknown>,
    'reload' | 'handleFullscreenChange' | 'handleColumnVisibleChange' | 'getColumnKey'
  >;
};

const TableContext = createContext<TableContextType | null>(null);

export const TableProvider = TableContext.Provider;

export function useTableContext() {
  const context = useContext(TableContext);
  if (!context) {
    throw new Error('useTableContext must be used within a TableProvider');
  }
  return context;
}
