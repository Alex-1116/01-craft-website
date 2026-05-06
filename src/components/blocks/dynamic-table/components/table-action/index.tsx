'use client';

import * as React from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { Separator } from '@/components/ui/separator';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger
} from '@/components/ui/tooltip';
import Icon from '@/components/basics/icon';
import { cn } from '@/libs/utils';
import type { ActionItem, TableActionProps } from '../../types/table-action';

type ActionButtonProps<TData> = {
  action: ActionItem<TData>;
  columnParams: TableActionProps<TData>['columnParams'];
};

// 渲染操作按钮
function ActionButton<TData>({ action, columnParams }: ActionButtonProps<TData>) {
  const [loading, setLoading] = React.useState(false);

  // 处理点击事件
  const handleClick = async () => {
    if (action.click) {
      setLoading(true);
      try {
        await action.click(columnParams);
      } finally {
        setLoading(false);
      }
    }
  };

  // 基础按钮
  const BaseButton = (
    <Button
      variant="ghost"
      size="sm"
      className={cn('h-auto px-2 py-1 cursor-pointer hover:bg-background hover:text-foreground hover:ring-1 hover:ring-border', { 'opacity-50 cursor-not-allowed': action.disabled })}
      disabled={action.disabled || loading}
      onClick={handleClick}
    >
      {action.icon && (
        <span className="mr-1">
          <Icon name={action.icon} />
        </span>
      )}
      {action.label}
    </Button>
  );

  // 带下拉菜单的按钮
  if (action.dropdown) {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger render={BaseButton} />
        <DropdownMenuContent align="end">
          {action.dropdown.doption.map((option, index) => (
            <DropdownMenuItem
              key={index}
              onClick={() => {
                if (option.onClick) {
                  setLoading(true);
                  try {
                    option.onClick();
                  } finally {
                    setLoading(false);
                  }
                }
              }}
            >
              {option.icon && (
                <span className="mr-1">
                  <Icon name={option.icon} />
                </span>
              )}
              {option.label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  // 带确认框的按钮
  if (action.popConfirm) {
    return (
      <AlertDialog>
        <AlertDialogTrigger render={BaseButton} />
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{action.popConfirm.title}</AlertDialogTitle>
            <AlertDialogDescription>
              {action.popConfirm.content}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction onClick={() => action.popConfirm?.onConfirm?.()}>确认</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    );
  }

  // 带提示的按钮
  if (action.tooltip) {
    const tooltipContent =
      typeof action.tooltip === 'string' ? action.tooltip : action.tooltip.content;
    const placement =
      typeof action.tooltip === 'object' ? action.tooltip.placement : 'top';

    return (
      <TooltipProvider delay={300}>
        <Tooltip>
          <TooltipTrigger render={BaseButton} />
          <TooltipContent side={placement}>{tooltipContent}</TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }

  return BaseButton;
}

export default function TableAction<TData = unknown>({
  actions,
  columnParams,
  divider = true
}: TableActionProps<TData>) {
  return (
    <div className="flex items-center gap-1">
      {actions.map((action, index) => (
        <React.Fragment key={`${index}-${action.label}`}>
          <ActionButton<TData> action={action} columnParams={columnParams} />
          {divider && index < actions.length - 1 && (
            <Separator orientation="vertical" className="data-vertical:self-center !h-4 bg-border" />
          )}
        </React.Fragment>
      ))}
    </div>
  );
}
