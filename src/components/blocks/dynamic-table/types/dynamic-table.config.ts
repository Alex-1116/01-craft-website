/**
 * @description 动态表格配置
 */
export default {
  fetchConfig: {
    // The field name of the current page passed to the background
    pageField: 'pageNum',
    // The number field name of each page displayed in the background
    sizeField: 'pageSize',
    // Field name of the form data returned by the interface
    listField: ['data', 'rows'],
    // Total number of tables returned by the interface field name
    totalField: 'total'
  },
  // Number of pages that can be selected
  pageSizeOptions: [10, 20, 30, 50],
  // Default display quantity on one page
  defaultPageSize: 10,
  // Custom general  sort function
  defaultSortFn: (a: Record<string, any>, b: Record<string, any>) => {
    return 0;
  },
  // Custom general filter function
  defaultFilterFn: (data: Record<string, any>) => {
    return data;
  }
} as const;
