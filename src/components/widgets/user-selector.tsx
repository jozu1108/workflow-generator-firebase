'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Search, User, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { UserProfile } from '@/lib/definitions';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';

interface UserSelectorProps {
  value?: {
    userId: string;
    userName: string;
    userAvatar?: string;
  };
  onChange: (
    value:
      | {
          userId: string;
          userName: string;
          userAvatar?: string;
        }
      | undefined
  ) => void;
  label?: string;
  settings?: {
    roleFilter?: string;
    departmentFilter?: string;
    allowMultiple?: boolean;
    autoOpen?: boolean;
    isDesignerPreview?: boolean;
  };
}

export function UserSelector({
  value,
  onChange,
  settings,
  label = 'User',
}: UserSelectorProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);

  const firestore = useFirestore();

  useEffect(() => {
    if (settings?.autoOpen && !settings?.isDesignerPreview) {
      setIsOpen(true);
    }
  }, [settings?.autoOpen, settings?.isDesignerPreview]);

  const usersQuery = useMemoFirebase(
    () => (firestore ? collection(firestore, 'users') : null),
    [firestore]
  );
  const { data: users, isLoading: loading } = useCollection<UserProfile>(usersQuery);

  const filteredUsers = (users || []).filter((user) => {
    let filtered = true;
    // Apply search filter
    if (searchQuery) {
      filtered =
        user.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.department?.toLowerCase().includes(searchQuery.toLowerCase());
    }

    // Apply role filter
    if (settings?.roleFilter) {
      filtered =
        filtered && user.roles?.some((role) => role.name === settings.roleFilter);
    }

    // Apply department filter
    if (settings?.departmentFilter) {
      filtered = filtered && user.department === settings.departmentFilter;
    }
    return filtered;
  });

  function handleSelectUser(user: UserProfile) {
    onChange({
      userId: user.id,
      userName: user.full_name,
      userAvatar: user.avatar_url || undefined,
    });
    setIsOpen(false);
  }

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <Button
        variant="outline"
        className="w-full justify-start bg-transparent"
        onClick={() => setIsOpen(true)}
      >
        {value ? (
          <div className="flex items-center gap-2">
            <Avatar className="h-6 w-6">
              <AvatarImage src={value.userAvatar} />
              <AvatarFallback>{getInitials(value.userName)}</AvatarFallback>
            </Avatar>
            <span>{value.userName}</span>
          </div>
        ) : (
          <>
            <User className="h-4 w-4 mr-2" />
            Select a user
          </>
        )}
      </Button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle>Select User</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search users..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>

            <div className="space-y-2 max-h-[400px] overflow-y-auto">
              {loading ? (
                <div className="text-center py-8 text-muted-foreground">
                  Loading users...
                </div>
              ) : filteredUsers.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No users found
                </div>
              ) : (
                filteredUsers.map((user) => (
                  <button
                    key={user.id}
                    onClick={() => handleSelectUser(user)}
                    className={cn(
                      'w-full flex items-center gap-3 p-3 rounded-lg border hover:bg-accent transition-colors',
                      value?.userId === user.id && 'bg-accent'
                    )}
                  >
                    <Avatar>
                      <AvatarImage src={user.avatar_url || undefined} />
                      <AvatarFallback>
                        {getInitials(user.full_name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 text-left">
                      <div className="font-medium">{user.full_name}</div>
                      <div className="text-sm text-muted-foreground">
                        {user.job_title} • {user.department}
                      </div>
                      <div className="flex gap-1 mt-1">
                        {user.roles?.map((role, idx) => (
                          <Badge
                            key={idx}
                            variant="secondary"
                            className="text-xs"
                          >
                            {role.name}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    {value?.userId === user.id && (
                      <Check className="h-5 w-5 text-primary" />
                    )}
                  </button>
                ))
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
