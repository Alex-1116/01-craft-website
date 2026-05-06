import { useMemo, useState, useRef, useEffect } from 'react';
import { isEqual } from 'lodash-es';
import type { DynamicTableProps, PaginationProps } from '../types';
import tableConfig from '../types/dynamic-table.config';
import { VisibilityState, RowSelectionState } from '@tanstack/react-table';

export type TableState<TData = unknown> = ReturnType<typeof useTableState<TData>>;

const DEFAULT_PAGINATION: NonNullable<PaginationProps> = {
  current: 1,
  pageSize: tableConfig.defaultPageSize,
  total: 0
};

function mergeTableProps<TData>(
  baseProps: DynamicTableProps<TData>,
  runtimeProps: Partial<DynamicTableProps<TData>>
): DynamicTableProps<TData> {
  return {
    ...baseProps,
    ...runtimeProps,
    toolbar: {
      ...baseProps.toolbar,
      ...runtimeProps.toolbar
    },
    settings: {
      ...baseProps.settings,
      ...runtimeProps.settings
    },
    pagination:
      runtimeProps.pagination === false
        ? false
        : {
            ...(typeof baseProps.pagination === 'object' ? baseProps.pagination : {}),
            ...(typeof runtimeProps.pagination === 'object' ? runtimeProps.pagination : {})
          },
    fetchConfig: {
      ...baseProps.fetchConfig,
      ...runtimeProps.fetchConfig
    },
    indexColumnProps: {
      ...baseProps.indexColumnProps,
      ...runtimeProps.indexColumnProps
    },
    actionColumnProps: {
      ...baseProps.actionColumnProps,
      ...runtimeProps.actionColumnProps
    },
    searchParams: {
      ...baseProps.searchParams,
      ...runtimeProps.searchParams
    }
  };
}

function createInitialVisibility<TData>(columns: DynamicTableProps<TData>['columns']): VisibilityState {
  return columns.reduce<VisibilityState>((visibility, column) => {
    if (column.hidden) {
      visibility[String(column.key)] = false;
    }
    return visibility;
  }, {});
}

export const useTableState = <TData = unknown>(baseProps: DynamicTableProps<TData>) => {
  const [runtimeProps, setRuntimeProps] = useState<Partial<DynamicTableProps<TData>>>({});

  const props = useMemo(() => mergeTableProps(baseProps, runtimeProps), [baseProps, runtimeProps]);

  const [internalData, setInternalData] = useState<TData[]>([]);
  const tableData = useMemo(() => props.data ?? internalData, [props.data, internalData]);
  const columns = useMemo(() => props.columns ?? [], [props.columns]);

  const paginationEnabled = props.pagination !== false && props.pageable !== false;
  const controlledPagination = typeof props.pagination === 'object' ? props.pagination : undefined;

  const [paginationState, setPagination] = useState<NonNullable<PaginationProps>>({
    ...DEFAULT_PAGINATION,
    ...controlledPagination
  });

  const [internalLoading, setInternalLoading] = useState<boolean>(!!props.loading);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [queryParamOverrides, setQueryParams] = useState<Record<string, any>>({});
  const [requestVersion, setRequestVersion] = useState(0);
  const [columnVisibilityOverrides, setColumnVisibility] = useState<VisibilityState>({});
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});

  const loading = props.loading ?? internalLoading;
  const pagination = useMemo(() => {
    if (!paginationEnabled) {
      return DEFAULT_PAGINATION;
    }

    return {
      ...DEFAULT_PAGINATION,
      ...paginationState,
      ...controlledPagination
    };
  }, [controlledPagination, paginationEnabled, paginationState]);

  const nextQueryParams = useMemo(() => {
    return {
      ...(props.searchParams ?? {}),
      ...queryParamOverrides
    };
  }, [props.searchParams, queryParamOverrides]);

  // 缓存查询参数，使用深度比较（isEqual）拦截不必要的引用变化
  // 必须在 useEffect 中更新 ref.current，避免在 Render 阶段产生副作用（Side Effects）违反 React 并发模式规范
  const queryParamsRef = useRef(nextQueryParams);
  useEffect(() => {
    if (!isEqual(queryParamsRef.current, nextQueryParams)) {
      queryParamsRef.current = nextQueryParams;
    }
  }, [nextQueryParams]);
  const queryParams = queryParamsRef.current;

  const initialVisibility = useMemo(() => createInitialVisibility(columns), [columns]);
  const columnVisibility = useMemo(() => {
    return {
      ...initialVisibility,
      ...columnVisibilityOverrides
    };
  }, [columnVisibilityOverrides, initialVisibility]);

  return {
    props,
    columns,
    tableData,
    setInternalData,
    runtimeProps,
    setRuntimeProps,
    paginationEnabled,
    pagination,
    setPagination,
    queryParams,
    setQueryParams,
    requestVersion,
    setRequestVersion,
    columnVisibility,
    setColumnVisibility,
    rowSelection,
    setRowSelection,
    loading,
    setInternalLoading,
    isFullscreen,
    setIsFullscreen
  };
};
