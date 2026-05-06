'use client';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { Download, Menu, Plus, Trash, Upload } from 'lucide-react';
import { ToolbarProps } from '../../types';

export default function Toolbar({
  add: addAction,
  delete: deleteAction,
  import: importAction,
  export: exportAction,
  onAdd,
  onDelete,
  onImport,
  onExport,
  selectedRows = 0
}: ToolbarProps) {
  return (
    <div className="flex items-center justify-between">
      {/* 移动端下拉菜单 */}
      <div className="md:hidden">
        <DropdownMenu>
          <DropdownMenuTrigger render={
            <Button variant="outline" size="icon" className="cursor-pointer h-8 w-8">
              <Menu className="h-4 w-4" />
            </Button>
          } />
          <DropdownMenuContent align="start">
            {addAction && (
              <DropdownMenuItem onClick={onAdd}>
                <Plus className="mr-2 h-4 w-4" />
                新增
              </DropdownMenuItem>
            )}
            {deleteAction && (
              <DropdownMenuItem
                onClick={onDelete}
                disabled={selectedRows === 0}
              >
                <Trash className="mr-2 h-4 w-4" />
                删除
              </DropdownMenuItem>
            )}
            {importAction && (
              <DropdownMenuItem onClick={onImport}>
                <Upload className="mr-2 h-4 w-4" />
                导入
              </DropdownMenuItem>
            )}
            {exportAction && (
              <DropdownMenuItem onClick={onExport}>
                <Download className="mr-2 h-4 w-4" />
                导出
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* PC端按钮组 */}
      <div className="hidden w-full items-center justify-between md:flex">
        <div className="flex items-center space-x-2">
          {addAction && (
            <Button
              variant="outline"
              size="sm"
              className="cursor-pointer h-8 px-3"
              onClick={onAdd}
            >
              <Plus className="mr-1 h-4 w-4" />
              新增
            </Button>
          )}
          {deleteAction && (
            <Button
              variant="outline"
              size="sm"
              className="cursor-pointer h-8 px-3"
              onClick={onDelete}
              disabled={selectedRows === 0}
            >
              <Trash className="mr-1 h-4 w-4" />
              删除
            </Button>
          )}
        </div>
        <div className="flex items-center space-x-2">
          {importAction && (
            <Button
              variant="outline"
              size="sm"
              className="cursor-pointer h-8 px-3"
              onClick={onImport}
            >
              <Upload className="mr-1 h-4 w-4" />
              导入
            </Button>
          )}
          {exportAction && (
            <Button
              variant="outline"
              size="sm"
              className="cursor-pointer h-8 px-3"
              onClick={onExport}
            >
              <Download className="mr-1 h-4 w-4" />
              导出
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
