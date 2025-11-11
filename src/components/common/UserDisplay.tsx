
'use client';

import { useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import type { UserProfile } from '@/lib/definitions';
import { doc } from 'firebase/firestore';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '../ui/skeleton';
import { User } from 'lucide-react';

interface UserDisplayProps {
  userId: string;
  showAvatar?: boolean;
}

function getInitials(name: string) {
    if (!name) return '?';
    return name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
}

export function UserDisplay({ userId, showAvatar = false }: UserDisplayProps) {
  const firestore = useFirestore();

  const userRef = useMemoFirebase(
    () => (firestore && userId ? doc(firestore, 'users', userId) : null),
    [firestore, userId]
  );

  const { data: user, isLoading } = useDoc<UserProfile>(userRef);

  if (isLoading) {
    return showAvatar ? <Skeleton className="h-8 w-24 rounded-md" /> : <Skeleton className="h-5 w-24 rounded-md" />;
  }

  if (!user) {
    return <span className="text-muted-foreground text-sm">Unknown User ({userId})</span>;
  }

  if (showAvatar) {
     return (
        <div className="flex items-center gap-2">
            <Avatar className="h-8 w-8">
                <AvatarImage src={user.avatar_url || ''} alt={user.full_name} />
                <AvatarFallback>{getInitials(user.full_name)}</AvatarFallback>
            </Avatar>
            <div>
                <p className="font-medium leading-none">{user.full_name}</p>
                <p className="text-xs text-muted-foreground">{user.job_title || 'No title'}</p>
            </div>
        </div>
     )
  }

  return <p className="font-medium">{user.full_name}</p>;
}
