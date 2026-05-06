declare namespace API {
  /** 
   * 列表分页元数据 
   */
  type PageMeta = {
    itemCount?: number;
    totalItems?: number;
    itemsPerPage?: number;
    totalPages?: number;
    currentPage?: number;
  };

  /** 
   * 分页列表的标准响应体 
   * 泛型 T 代表单条记录的类型，例如 API.PageResult<User>
   */
  type PageResult<T = unknown> = {
    items?: T[];
    meta?: PageMeta;
  };

  /** 
   * 带有分页参数的通用查询请求 
   */
  type PageQuery<T = unknown> = {
    page?: number;
    pageSize?: number;
  } & Partial<T>;

  /** 
   * 标准错误响应 
   */
  type ErrorResponse = {
    /** 业务约定的错误码 */
    errorCode: string;
    /** 业务上的错误信息 */
    errorMessage?: string;
    /** 业务上的请求是否成功 */
    success?: boolean;
  };
}