'use client';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import {
  Columns,
  Eye,
  EyeOff,
  Maximize2,
  Minimize2,
  RefreshCw,
  Settings2
} from 'lucide-react';
import { useTableContext } from '../../hooks';
import type { TableSettingsProps } from '../../types';

export default function TableSettings({
  refresh = true,
  fullscreen = true,
  columnVisibility: allowColumnVisibility = true,
  columns
}: TableSettingsProps) {
  const { tableState, tableMethods } = useTableContext();
  const { isFullscreen, columnVisibility } = tableState;
  const { reload, handleFullscreenChange, handleColumnVisibleChange, getColumnKey } = tableMethods;

  const getIsColumnVisible = (key: string) => columnVisibility[key] ?? true;

  return (
    <div className="ml-auto flex items-center gap-2">
      {refresh && (
        <Button
          variant="outline"
          size="icon"
          className="hidden cursor-pointer lg:flex"
          onClick={() => reload()}
        >
          <RefreshCw className="h-4 w-4" />
          <span className="sr-only">刷新</span>
        </Button>
      )}
      {fullscreen && (
        <Button
          variant="outline"
          size="icon"
          className="hidden cursor-pointer lg:flex"
          onClick={() => handleFullscreenChange()}
        >
          {isFullscreen ? (
            <Minimize2 className="h-4 w-4" />
          ) : (
            <Maximize2 className="h-4 w-4" />
          )}
          <span className="sr-only">{isFullscreen ? '退出全屏' : '全屏'}</span>
        </Button>
      )}

      {(refresh || fullscreen) && (
        <DropdownMenu>
          <DropdownMenuTrigger render={
            <Button
              variant="outline"
              size="icon"
              className="ml-auto cursor-pointer lg:hidden"
            >
              <Settings2 className="h-4 w-4" />
              <span className="sr-only">表格设置</span>
            </Button>
          } />
          <DropdownMenuContent align="end">
            <DropdownMenuGroup>
              {refresh && (
                <DropdownMenuItem onClick={() => reload()}>
                  <RefreshCw className="mr-2 h-4 w-4" />
                  <span>刷新</span>
                </DropdownMenuItem>
              )}
              {fullscreen && (
                <DropdownMenuItem
                  onClick={() => handleFullscreenChange()}
                >
                  {isFullscreen ? (
                    <>
                      <Minimize2 className="mr-2 h-4 w-4" />
                      <span>退出全屏</span>
                    </>
                  ) : (
                    <>
                      <Maximize2 className="mr-2 h-4 w-4" />
                      <span>全屏</span>
                    </>
                  )}
                </DropdownMenuItem>
              )}
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      )}

      {allowColumnVisibility && (
        <DropdownMenu>
          <DropdownMenuTrigger render={
            <Button
              variant="outline"
              size="icon"
              className="cursor-pointer lg:flex"
            >
              <Columns className="h-4 w-4" />
              <span className="sr-only">列显示</span>
            </Button>
          } />
          <DropdownMenuContent align="end">
            <DropdownMenuGroup>
              {columns.map((column) => {
                const columnKey = getColumnKey(column);
                const isVisible = getIsColumnVisible(columnKey);

                return (
                  <DropdownMenuItem
                    key={columnKey}
                    onClick={() => handleColumnVisibleChange(columnKey, !isVisible)}
                  >
                    {isVisible ? (
                      <Eye className="mr-2 h-4 w-4" />
                    ) : (
                    <EyeOff className="mr-2 h-4 w-4" />
                    )}
                    <span>{column.title}</span>
                  </DropdownMenuItem>
                );
              })}
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </div>
  );
}
