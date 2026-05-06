import { useCallback, useEffect, useRef } from 'react';
import { get, isFunction } from 'lodash-es';
import type { DynamicTableFetchResponse, DynamicTableProps, PaginationProps } from '../types';
import tableConfig from '../types/dynamic-table.config';
import type { TableState } from './useTableState';

export type TableMethods<TData = unknown> = ReturnType<typeof useTableMethods<TData>>;

interface UseTableMethodsPayload<TData = unknown> {
  tableState: TableState<TData>;
}

export const useTableMethods = <TData = unknown>(payload: UseTableMethodsPayload<TData>) => {
  const { tableState } = payload;
  const {
    props,
    paginationEnabled,
    pagination,
    queryParams,
    requestVersion,
    setInternalData,
    setPagination,
    setInternalLoading,
    setRuntimeProps,
    setQueryParams,
    setRequestVersion,
    setRowSelection,
    setColumnVisibility,
    setIsFullscreen
  } = tableState;

  const hasInitializedRef = useRef(false);
  const currentPage = pagination.current ?? 1;
  const currentPageSize = pagination.pageSize ?? tableConfig.defaultPageSize;

  const setProps = useCallback((props: Partial<DynamicTableProps<TData>>) => {
    setRuntimeProps((prev) => ({ ...prev, ...props }));
  }, [setRuntimeProps]);

  // Latest Ref Pattern: 缓存最新的 props，避免因为父组件重新渲染（如内联函数/对象变化）
  // 导致内部 useCallback/useEffect 的依赖项变化而引发无限死循环。
  // 这种写法将业务逻辑的重新渲染与表格底层核心逻辑完美隔离，极大提升了开发体验（DX）。
  const propsRef = useRef(props);
  useEffect(() => {
    propsRef.current = props;
  }, [props]);

  const buildRequestParams = useCallback((extraParams: Record<string, any> = {}) => {
    const { fetchConfig } = propsRef.current;
    const { pageField, sizeField } = {
      ...tableConfig.fetchConfig,
      ...fetchConfig
    };

    const pageParams = paginationEnabled
      ? {
          [pageField]: currentPage,
          [sizeField]: currentPageSize
        }
      : {};

    return {
      ...queryParams,
      ...pageParams,
      ...extraParams
    };
  }, [currentPage, currentPageSize, paginationEnabled, queryParams]);

  const resolveResultItems = useCallback((
    response: TData[] | DynamicTableFetchResponse<TData>,
    listField: readonly string[]
  ) => {
    if (Array.isArray(response)) {
      return response;
    }

    for (const field of listField) {
      const value = get(response, field);
      if (Array.isArray(value)) {
        return value as TData[];
      }
    }

    return [];
  }, []);

  const resolveResultTotal = useCallback((
    response: TData[] | DynamicTableFetchResponse<TData>,
    itemsLength: number,
    totalField: string
  ) => {
    if (Array.isArray(response)) {
      return itemsLength;
    }

    const total = Number(get(response, totalField));
    if (!Number.isNaN(total)) {
      return total;
    }

    const meta = response.meta;
    return Number(meta?.totalItems ?? meta?.itemCount ?? itemsLength);
  }, []);

  const fetchData = useCallback(async (params: Record<string, any> = {}) => {
    const { dataRequest, data, fetchConfig } = propsRef.current;

    if (!dataRequest || !isFunction(dataRequest) || data !== undefined) {
      return;
    }

    const { listField, totalField, pageField } = {
      ...tableConfig.fetchConfig,
      ...fetchConfig
    };

    const requestParams = buildRequestParams(params);

    try {
      setInternalLoading(true);
      const response = await dataRequest(requestParams);
      const resultItems = resolveResultItems(response, listField);
      const resultTotal = resolveResultTotal(response, resultItems.length, totalField);

      setInternalData(resultItems);
      if (paginationEnabled) {
        setPagination((prev) => ({
          ...prev,
          total: resultTotal,
          current: Number(requestParams[pageField] ?? prev.current ?? 1)
        }));
      }

      setRowSelection({});
      return resultItems;
    } catch (error) {
      console.error('表格查询出错：', error);
      setInternalData([]);
      if (paginationEnabled) {
        setPagination((prev) => ({ ...prev, total: 0 }));
      }
      throw error;
    } finally {
      setInternalLoading(false);
    }
  }, [
    buildRequestParams,
    paginationEnabled,
    resolveResultItems,
    resolveResultTotal,
    setInternalData,
    setInternalLoading,
    setPagination,
    setRowSelection
  ]);

  useEffect(() => {
    const { dataRequest, data, immediate } = propsRef.current;

    if (!dataRequest || data !== undefined) {
      return;
    }

    if (!hasInitializedRef.current) {
      hasInitializedRef.current = true;
      if (immediate === false) {
        return;
      }
    }

    void fetchData();
  }, [
    fetchData,
    currentPage,
    currentPageSize,
    queryParams,
    requestVersion
  ]);

  const notifyPaginationChange = useCallback((page: number, pageSize: number) => {
    const pagination = propsRef.current.pagination;
    if (typeof pagination === 'object') {
      pagination.onCurrentChange?.(page);
      pagination.onChange?.(page, pageSize);
    }
  }, []);

  const handleSubmit = useCallback((params: Record<string, any>, page = 1) => {
    setQueryParams(params);
    if (paginationEnabled) {
      setPagination((prev) => ({
        ...prev,
        current: page
      }));
    }
    setRequestVersion((prev) => prev + 1);
  }, [paginationEnabled, setPagination, setQueryParams, setRequestVersion]);

  const handleCurrentChange = useCallback((page: number) => {
    if (!paginationEnabled || page === currentPage) {
      return;
    }

    setPagination((prev) => ({ ...prev, current: page }));
    notifyPaginationChange(page, currentPageSize);
  }, [currentPage, currentPageSize, notifyPaginationChange, paginationEnabled, setPagination]);

  const handlePageSizeChange = useCallback((pageSize: number) => {
    if (!paginationEnabled) {
      return;
    }

    setPagination((prev) => ({
      ...prev,
      current: 1,
      pageSize
    }));
    
    const pagination = propsRef.current.pagination;
    if (typeof pagination === 'object') {
      pagination.onPageSizeChange?.(pageSize);
      pagination.onChange?.(1, pageSize);
    }
  }, [paginationEnabled, setPagination]);

  const updatePagination = useCallback((info: Partial<PaginationProps>) => {
    if (!paginationEnabled) {
      return;
    }

    setPagination((prev) => ({
        ...prev,
        ...info
      }));
  }, [paginationEnabled, setPagination]);

  const reload = useCallback(async (resetPageIndex = false) => {
    if (paginationEnabled && resetPageIndex) {
      setPagination((prev) => ({ ...prev, current: 1 }));
    }
    setRequestVersion((prev) => prev + 1);
  }, [paginationEnabled, setPagination, setRequestVersion]);

  const getColumnKey = useCallback((column: { key: string | number | symbol }) => {
    return column.key as string;
  }, []);

  const handleColumnVisibleChange = useCallback((key: string, isVisible?: boolean) => {
    setColumnVisibility((prev) => {
      const nextVisible = isVisible ?? !(prev[key] ?? true);
      return {
        ...prev,
        [key]: nextVisible
      };
    });
  }, [setColumnVisibility]);

  const handleFullscreenChange = useCallback(() => {
    setIsFullscreen((prev) => !prev);
  }, [setIsFullscreen]);

  return {
    setProps,
    handleSubmit,
    fetchData,
    handleCurrentChange,
    handlePageSizeChange,
    updatePagination,
    reload,
    getColumnKey,
    handleColumnVisibleChange,
    handleFullscreenChange
  };
};
