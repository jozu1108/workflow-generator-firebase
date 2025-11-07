"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Search, User, Check } from "lucide-react"
import { cn } from "@/lib/utils"
import type { UserProfile } from "@/lib/definitions"

const mockUsers: UserProfile[] = [
    {
      id: "usr_001",
      full_name: "Alice Johnson",
      avatar_url: "https://picsum.photos/seed/alice/40/40",
      job_title: "Warehouse Manager",
      department: "Operations",
      email: "alice.j@example.com",
      roles: [{ name: 'manager' }, { name: 'admin' }],
    },
    {
      id: "usr_002",
      full_name: "Bob Williams",
      avatar_url: "https://picsum.photos/seed/bob/40/40",
      job_title: "Forklift Operator",
      department: "Logistics",
      email: "bob.w@example.com",
      roles: [{ name: 'operator' }],
    },
    {
      id: "usr_003",
      full_name: "Charlie Brown",
      avatar_url: "https://picsum.photos/seed/charlie/40/40",
      job_title: "Dock Worker",
      department: "Receiving",
      email: "charlie.b@example.com",
      roles: [{ name: 'worker' }],
    },
    {
      id: "usr_004",
      full_name: "Diana Miller",
      avatar_url: "https://picsum.photos/seed/diana/40/40",
      job_title: "Supervisor",
      department: "Shipping",
      email: "diana.m@example.com",
      roles: [{ name: 'supervisor' }],
    },
]

interface UserSelectorProps {
  value?: {
    userId: string
    userName: string
    userAvatar?: string
  }
  onChange: (value: {
    userId: string
    userName: string
    userAvatar?: string
  } | undefined) => void
  label?: string
  settings?: {
    roleFilter?: string
    departmentFilter?: string
    allowMultiple?: boolean
  }
}

export function UserSelector({ value, onChange, settings, label = "User" }: UserSelectorProps) {
  const [users, setUsers] = useState<UserProfile[]>([])
  const [filteredUsers, setFilteredUsers] = useState<UserProfile[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [isOpen, setIsOpen] = useState(false)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (isOpen) {
      loadUsers()
    }
  }, [isOpen])

  useEffect(() => {
    filterUsers()
  }, [searchQuery, users])

  async function loadUsers() {
    setLoading(true)
    // Simulate API call
    setTimeout(() => {
        setUsers(mockUsers)
        setFilteredUsers(mockUsers)
        setLoading(false)
    }, 500)
  }

  function filterUsers() {
    let filtered = users

    // Apply search filter
    if (searchQuery) {
      filtered = filtered.filter(
        (user) =>
          user.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          user.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          user.department?.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    }

    // Apply role filter
    if (settings?.roleFilter) {
      filtered = filtered.filter((user) => user.roles?.some((role) => role.name === settings.roleFilter))
    }

    // Apply department filter
    if (settings?.departmentFilter) {
      filtered = filtered.filter((user) => user.department === settings.departmentFilter)
    }

    setFilteredUsers(filtered)
  }

  function handleSelectUser(user: UserProfile) {
    onChange({
      userId: user.id,
      userName: user.full_name,
      userAvatar: user.avatar_url || undefined,
    })
    setIsOpen(false)
  }
  
  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2)
  }

  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <Button variant="outline" className="w-full justify-start bg-transparent" onClick={() => setIsOpen(true)}>
        {value ? (
          <div className="flex items-center gap-2">
            <Avatar className="h-6 w-6">
              <AvatarImage src={value.userAvatar} />
              <AvatarFallback>
                {getInitials(value.userName)}
              </AvatarFallback>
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
                <div className="text-center py-8 text-muted-foreground">Loading users...</div>
              ) : filteredUsers.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">No users found</div>
              ) : (
                filteredUsers.map((user) => (
                  <button
                    key={user.id}
                    onClick={() => handleSelectUser(user)}
                    className={cn(
                      "w-full flex items-center gap-3 p-3 rounded-lg border hover:bg-accent transition-colors",
                      value?.userId === user.id && "bg-accent",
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
                          <Badge key={idx} variant="secondary" className="text-xs">
                            {role.name}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    {value?.userId === user.id && <Check className="h-5 w-5 text-primary" />}
                  </button>
                ))
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
