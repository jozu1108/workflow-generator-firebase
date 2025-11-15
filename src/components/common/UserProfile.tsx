
'use client';

import { useI18n } from '@/i18n/client';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { LocaleSwitcher } from '@/components/common/LocaleSwitcher';
import { ThemeToggle } from '@/components/common/ThemeToggle';

export function UserProfile() {
  const t = useI18n();

  return (
    <div className="flex items-center justify-between gap-3 p-2">
      <div className="flex items-center gap-3">
        <Avatar className="size-8">
          <AvatarImage src="https://picsum.photos/seed/user/40/40" alt="User" />
          <AvatarFallback>JD</AvatarFallback>
        </Avatar>
        <div className="flex flex-col group-data-[collapsible=icon]:hidden">
          <span className="text-sm font-medium text-sidebar-foreground">{t('user.name')}</span>
          <span className="text-xs text-sidebar-foreground/70">{t('user.role')}</span>
        </div>
      </div>
      <div className="flex items-center gap-1 group-data-[collapsible=icon]:hidden">
        <LocaleSwitcher />
        <ThemeToggle />
      </div>
    </div>
  );
}
