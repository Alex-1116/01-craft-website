'use client';

import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { PaginationProps } from '../../types';

const defaultPageSizeOptions = [10, 20, 50, 100];

export default function Pagination({
  pageSize = 10,
  current = 1,
  total = 0,
  pageSizeOptions = defaultPageSizeOptions,
  onCurrentChange,
  onPageSizeChange,
  ...props
}: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const startItem = total === 0 ? 0 : (current - 1) * pageSize + 1;
  const endItem = total === 0 ? 0 : Math.min(current * pageSize, total);

  const handlePageChange = (page: number) => {
    if (page < 1 || page > totalPages) return;
    onCurrentChange?.(page);
  };

  const handlePageSizeChange = (size: string | null) => {
    if (!size) return;
    const newSize = Number(size);
    onPageSizeChange?.(newSize);
  };

  return (
    <div className="flex items-center justify-end px-2">
      {'selectedCount' in props && (
        <div className="text-muted-foreground hidden text-sm lg:flex mr-auto">
          已选择 {props.selectedCount} / {total} 条
        </div>
      )}
      <div className="item-center flex w-full justify-between gap-6 lg:w-fit">
        <div className="hidden items-center gap-2 lg:flex">
          <span className="text-sm font-medium">每页显示</span>
          <Select value={String(pageSize)} onValueChange={handlePageSizeChange}>
            <SelectTrigger size="sm" className="w-auto">
              <SelectValue />
            </SelectTrigger>
            <SelectContent side="top">
              {pageSizeOptions.map((size) => (
                <SelectItem key={size} value={String(size)}>
                  {size}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <span className="text-sm font-medium">条</span>
        </div>
        <div className="text-muted-foreground flex w-fit items-center text-sm">
          显示 {startItem}-{endItem} 条，共 {total} 条
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="cursor-pointer"
            onClick={() => handlePageChange(current - 1)}
            disabled={current === 1}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <div className="flex items-center">
            <span className="text-sm font-medium">{current}</span>
            <span className="text-muted-foreground mx-1 text-sm">/</span>
            <span className="text-muted-foreground text-sm">{totalPages}</span>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="cursor-pointer"
            onClick={() => handlePageChange(current + 1)}
            disabled={current === totalPages}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
