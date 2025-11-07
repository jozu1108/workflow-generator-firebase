'use client';

import {
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenuSub,
  SidebarMenuSubItem,
  SidebarMenuSubButton,
} from '@/components/ui/sidebar';
import {
  Camera,
  LayoutGrid,
  PencilRuler,
  PlayCircle,
  ChevronDown,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import * as React from 'react';
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from '@/components/ui/collapsible';
import { cn } from '@/lib/utils';

export function Nav() {
  const pathname = usePathname();
  const [workflowsOpen, setWorkflowsOpen] = React.useState(pathname.startsWith('/workflows'));

  return (
    <div className="w-full">
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton
            asChild
            isActive={pathname === '/dashboard'}
            tooltip="Dashboard"
          >
            <Link href="/dashboard">
              <LayoutGrid />
              <span>Dashboard</span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
        <SidebarMenuItem>
          <SidebarMenuButton
            asChild
            isActive={pathname === '/capture'}
            tooltip="AI Capture"
          >
            <Link href="/capture">
              <Camera />
              <span>AI Capture</span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>

      <SidebarGroup>
        <Collapsible open={workflowsOpen} onOpenChange={setWorkflowsOpen}>
          <div className="flex items-center justify-between">
            <SidebarGroupLabel>Workflows</SidebarGroupLabel>
            <CollapsibleTrigger asChild>
               <button className="pr-2 text-sidebar-foreground/50 hover:text-sidebar-foreground transition-colors">
                <ChevronDown className={cn("h-4 w-4 transition-transform", workflowsOpen && "rotate-180")} />
              </button>
            </CollapsibleTrigger>
          </div>
          <CollapsibleContent>
             <SidebarMenu className="py-2">
              <SidebarMenuItem>
                <SidebarMenuButton
                  asChild
                  isActive={pathname === '/workflows/designer'}
                  tooltip="Workflow Designer"
                >
                  <Link href="/workflows/designer">
                    <PencilRuler />
                    <span>Designer</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton
                  asChild
                  isActive={pathname === '/workflows/execute'}
                  tooltip="Execute Workflow"
                >
                  <Link href="/workflows/execute">
                    <PlayCircle />
                    <span>Executor</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </CollapsibleContent>
        </Collapsible>
      </SidebarGroup>
    </div>
  );
}
