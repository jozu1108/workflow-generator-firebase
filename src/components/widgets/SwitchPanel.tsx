
'use client';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import * as LucideIcons from 'lucide-react';
import type { Icon } from 'lucide-react';

interface SwitchButton {
  id: string;
  label: string;
  icon?: keyof typeof LucideIcons;
  color?: string;
  textColor?: string;
  action: {
    type: 'jumpToStep';
    stepId: string;
  };
}

interface SwitchPanelProps {
  onAction: (action: SwitchButton['action']) => void;
  settings?: {
    buttons?: SwitchButton[];
    layout?: 'grid' | 'list' | 'inline';
    size?: 'sm' | 'md' | 'lg';
  };
}

export function SwitchPanel({ onAction, settings = {} }: SwitchPanelProps) {
  const { buttons = [], layout = 'grid', size = 'md' } = settings;

  const handleButtonClick = (button: SwitchButton) => {
    if (button.action) {
      onAction(button.action);
    }
  };

  const layoutClasses = {
    grid: 'grid grid-cols-2 gap-4',
    list: 'flex flex-col gap-3',
    inline: 'flex flex-wrap gap-2 justify-center',
  };

  const sizeClasses = {
    sm: 'h-10 text-xs px-3',
    md: 'h-14 text-sm px-4 py-3',
    lg: 'h-20 text-base px-6 py-4',
  };

  return (
    <div className={cn('p-2', layoutClasses[layout])}>
      {buttons.map((button) => {
        const IconComponent = button.icon ? (LucideIcons[button.icon] as Icon) : null;
        
        const buttonStyle: React.CSSProperties = {
          '--button-bg': button.color,
          '--button-text': button.textColor,
          '--button-bg-hover': button.color ? `${button.color}E6` : undefined,
        } as React.CSSProperties;

        return (
          <Button
            key={button.id}
            variant="default"
            onClick={() => handleButtonClick(button)}
            className={cn(
                'flex items-center justify-center gap-2 font-semibold shadow-sm transition-all duration-200 transform hover:scale-105 active:scale-95',
                button.color ? 'bg-[--button-bg] hover:bg-[--button-bg-hover]' : 'bg-primary hover:bg-primary/90',
                button.textColor ? 'text-[--button-text]' : 'text-primary-foreground',
                sizeClasses[size],
                layout === 'list' ? 'w-full' : ''
            )}
            style={buttonStyle}
          >
            {IconComponent && <IconComponent className="h-5 w-5" />}
            <span>{button.label}</span>
          </Button>
        );
      })}
    </div>
  );
}
