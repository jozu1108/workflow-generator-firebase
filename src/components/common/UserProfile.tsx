'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { ThemeToggle } from '@/components/common/ThemeToggle';

export function UserProfile() {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3 p-2">
        <div className="flex items-center gap-3">
          <Avatar className="size-8">
            <AvatarImage src="https://picsum.photos/seed/user/40/40" alt="User" />
            <AvatarFallback>JD</AvatarFallback>
          </Avatar>
          <div className="flex flex-col group-data-[collapsible=icon]:hidden">
            <span className="text-sm font-medium text-sidebar-foreground">
              John Doe
            </span>
            <span className="text-xs text-sidebar-foreground/70">Admin</span>
          </div>
        </div>
        <div className="group-data-[collapsible=icon]:hidden">
          <ThemeToggle />
        </div>
      </div>
      <div className="p-2 flex justify-end">
        <SidebarTrigger className="hidden md:flex" />
      </div>
    </div>
  );
}
